import crypto from 'crypto';
import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import Certificate from '../models/Certificate.js';
import UserProgress from '../models/UserProgress.js';
import TypingResult from '../models/TypingResult.js';
import Activity from '../models/Activity.js';

export const checkCertificateEligibility = async (user) => {
  const [completedProgress, bestEn, bestHi, bestAny, existingCerts] = await Promise.all([
    UserProgress.find({ userId: user._id, status: 'completed' }).lean(),
    TypingResult.findOne({ userId: user._id, language: 'en' }).sort({ wpm: -1 }).lean(),
    TypingResult.findOne({ userId: user._id, language: 'hi' }).sort({ wpm: -1 }).lean(),
    TypingResult.findOne({ userId: user._id }).sort({ wpm: -1 }).lean(),
    Certificate.find({ userId: user._id }).lean(),
  ]);

  const enCompleted = completedProgress.filter((p) => p.language === 'en').length;
  const hiCompleted = completedProgress.filter((p) => p.language === 'hi').length;
  const issuedTypes = new Set(existingCerts.map((c) => c.type));

  const catalog = [
    {
      type: 'english_academy',
      title: 'English Typing Academy Graduate',
      requirement: 'Complete all 12 English Academy levels',
      language: 'en',
      eligible: enCompleted >= 12,
      progress: `${enCompleted}/12 lessons`,
      verifiedWPM: bestEn?.wpm || user.stats.bestEnglishWPM || 0,
      verifiedAccuracy: bestEn?.accuracy || user.stats.averageAccuracy || 0,
      issued: issuedTypes.has('english_academy'),
    },
    {
      type: 'hindi_academy',
      title: 'Hindi Typing Academy Graduate',
      requirement: 'Complete all 12 Hindi Academy levels',
      language: 'hi',
      eligible: hiCompleted >= 12,
      progress: `${hiCompleted}/12 lessons`,
      verifiedWPM: bestHi?.wpm || user.stats.bestHindiWPM || 0,
      verifiedAccuracy: bestHi?.accuracy || user.stats.averageAccuracy || 0,
      issued: issuedTypes.has('hindi_academy'),
    },
    {
      type: 'all_lessons',
      title: 'Bilingual Typing Master',
      requirement: 'Complete all 12 English and all 12 Hindi levels',
      language: 'bilingual',
      eligible: enCompleted >= 12 && hiCompleted >= 12,
      progress: `${enCompleted + hiCompleted}/24 lessons`,
      verifiedWPM: bestAny?.wpm || user.stats.bestWPM || 0,
      verifiedAccuracy: bestAny?.accuracy || user.stats.averageAccuracy || 0,
      issued: issuedTypes.has('all_lessons'),
    },
    {
      type: 'wpm_milestone',
      title: 'Verified Speed & Accuracy Distinction (40+ WPM)',
      requirement: 'Achieve a verified test of 40+ WPM with at least 92% accuracy',
      language: bestAny?.language || 'en',
      eligible: Boolean(bestAny && bestAny.wpm >= 40 && bestAny.accuracy >= 92),
      progress: `Best: ${bestAny?.wpm || 0} WPM / ${bestAny?.accuracy || 0}%`,
      verifiedWPM: bestAny?.wpm || 0,
      verifiedAccuracy: bestAny?.accuracy || 0,
      issued: issuedTypes.has('wpm_milestone'),
    },
  ];

  return { catalog, existingCerts };
};

export const issueVerifiedCertificate = async (user, type) => {
  const { catalog } = await checkCertificateEligibility(user);
  const target = catalog.find((c) => c.type === type);

  if (!target) {
    const err = new Error('Invalid certificate type.');
    err.statusCode = 400;
    throw err;
  }

  if (!target.eligible) {
    const err = new Error(`Not yet eligible for "${target.title}". Requirement: ${target.requirement}.`);
    err.statusCode = 403;
    throw err;
  }

  const existing = await Certificate.findOne({ userId: user._id, type });
  if (existing) return existing;

  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const certificateId = `TM-${year}-${suffix}`;

  const cert = await Certificate.create({
    certificateId,
    userId: user._id,
    recipientName: user.displayName,
    type,
    title: target.title,
    achievementText: `Successfully satisfied all verified performance requirements for ${target.title} on Lakshyam Typing.`,
    language: target.language,
    verifiedWPM: Math.round(target.verifiedWPM * 10) / 10,
    verifiedAccuracy: Math.round(target.verifiedAccuracy * 10) / 10,
  });

  await Activity.create({
    userId: user._id,
    type: 'certificate_earned',
    title: `Certificate Earned: ${target.title}`,
    summary: `Certificate ID: ${certificateId}`,
    language: target.language === 'bilingual' ? 'all' : target.language,
    wpm: cert.verifiedWPM,
    accuracy: cert.verifiedAccuracy,
    xpEarned: 0,
  });

  return cert;
};

export const streamCertificatePDF = async (cert, res, origin = '') => {
  const rawOrigin = (
    origin ||
    process.env.CLIENT_URL?.split(',')[0]?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : 'https://lakshyamtyping.vercel.app')
  ).replace(/\/$/, '');
  const isLocalOrigin = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(rawOrigin);
  const baseOrigin = isLocalOrigin
    ? (process.env.PUBLIC_APP_URL || 'https://lakshyamtyping.vercel.app').replace(/\/$/, '')
    : rawOrigin;
  const verifyUrl = `${baseOrigin}/verify/${encodeURIComponent(cert.certificateId)}`;
  const qrBuffer = await QRCode.toBuffer(verifyUrl, {
    width: 150,
    margin: 1,
    color: { dark: '#0B1F4D', light: '#FFFFFF' },
  });

  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margin: 36,
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="LakshyamTyping-Certificate-${cert.certificateId}.pdf"`
  );

  doc.pipe(res);

  const w = doc.page.width;
  const h = doc.page.height;

  // Soft ivory background
  doc.rect(0, 0, w, h).fill('#FFFDF8');

  // Outer & inner decorative borders (Navy Blue + Golden Yellow)
  doc.rect(22, 22, w - 44, h - 44).lineWidth(4).stroke('#0B1F4D');
  doc.rect(32, 32, w - 64, h - 64).lineWidth(1.5).stroke('#D97706');

  // Corner accents
  const cornerLen = 18;
  const corners = [
    [32, 32, 1, 1],
    [w - 32, 32, -1, 1],
    [32, h - 32, 1, -1],
    [w - 32, h - 32, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    doc
      .moveTo(cx, cy + dy * cornerLen)
      .lineTo(cx, cy)
      .lineTo(cx + dx * cornerLen, cy)
      .lineWidth(3)
      .stroke('#0B1F4D');
  }

  // Header brand
  doc
    .font('Helvetica-Bold')
    .fontSize(22)
    .fillColor('#0B1F4D')
    .text('LAKSHYAM TYPING', 0, 56, { align: 'center', characterSpacing: 1.5 });

  doc
    .font('Helvetica')
    .fontSize(9.5)
    .fillColor('#64748B')
    .text('BILINGUAL TYPING ACADEMY  •  TYPE FASTER • LEARN BETTER • IMPROVE TOGETHER', 0, 84, {
      align: 'center',
    });

  // Certificate Title
  doc
    .font('Helvetica-Bold')
    .fontSize(32)
    .fillColor('#101827')
    .text('CERTIFICATE OF ACHIEVEMENT', 0, 118, { align: 'center' });

  doc
    .moveTo(w / 2 - 110, 158)
    .lineTo(w / 2 + 110, 158)
    .lineWidth(2)
    .stroke('#F59E0B');

  doc
    .font('Helvetica')
    .fontSize(12)
    .fillColor('#475569')
    .text('THIS IS PROUDLY PRESENTED TO', 0, 174, { align: 'center', characterSpacing: 1 });

  // Recipient
  doc
    .font('Helvetica-Bold')
    .fontSize(32)
    .fillColor('#4F46E5')
    .text(cert.recipientName, 0, 200, { align: 'center' });

  doc
    .moveTo(w / 2 - 180, 240)
    .lineTo(w / 2 + 180, 240)
    .lineWidth(1)
    .stroke('#CBD5E1');

  // Achievement
  doc
    .font('Helvetica-Bold')
    .fontSize(17)
    .fillColor('#0F172A')
    .text(cert.title, 0, 256, { align: 'center' });

  doc
    .font('Helvetica')
    .fontSize(12)
    .fillColor('#334155')
    .text(cert.achievementText, 110, 284, { width: w - 220, align: 'center' });

  // Verified 4-column metrics bar
  const boxX = 80;
  const boxY = 332;
  const boxW = w - 160;
  const colW = boxW / 4;
  doc.roundedRect(boxX, boxY, boxW, 74, 8).fillAndStroke('#F8FAFC', '#CBD5E1');

  const trackLabel =
    cert.language === 'hi' ? 'Hindi (Devanagari)' : cert.language === 'bilingual' ? 'English & Hindi' : 'English';
  const dateStr = new Date(cert.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const statsCols = [
    { val: `${cert.verifiedWPM} WPM`, label: 'VERIFIED SPEED', color: '#2563EB' },
    { val: `${cert.verifiedAccuracy}%`, label: 'VERIFIED ACCURACY', color: '#16A34A' },
    { val: trackLabel, label: 'LANGUAGE TRACK', color: '#7C3AED' },
    { val: dateStr, label: 'ISSUED DATE', color: '#0F172A' },
  ];

  statsCols.forEach((col, i) => {
    const x = boxX + i * colW;
    if (i > 0) {
      doc
        .moveTo(x, boxY + 14)
        .lineTo(x, boxY + 60)
        .lineWidth(0.75)
        .stroke('#E2E8F0');
    }
    doc
      .font('Helvetica-Bold')
      .fontSize(col.val.length > 14 ? 13 : 17)
      .fillColor(col.color)
      .text(col.val, x + 6, boxY + 17, { width: colW - 12, align: 'center' });
    doc
      .font('Helvetica')
      .fontSize(8.5)
      .fillColor('#64748B')
      .text(col.label, x + 6, boxY + 46, { width: colW - 12, align: 'center' });
  });

  // Bottom verification row: ID (left), Seal (center), QR Code (right)
  const footerY = h - 134;

  doc
    .font('Helvetica-Bold')
    .fontSize(10.5)
    .fillColor('#0F172A')
    .text('Lakshyam Typing Verification Board', 56, footerY + 18);
  doc
    .font('Helvetica')
    .fontSize(9.5)
    .fillColor('#475569')
    .text(`Certificate ID: ${cert.certificateId}`, 56, footerY + 36);
  doc
    .font('Helvetica')
    .fontSize(8.5)
    .fillColor('#2563EB')
    .text(`Verify: ${baseOrigin.replace(/^https?:\/\//, '')}/verify/${cert.certificateId}`, 56, footerY + 52, {
      width: 310,
    });

  // Official circular seal in center
  const sealX = w / 2;
  const sealY = footerY + 38;
  doc.circle(sealX, sealY, 32).lineWidth(2.5).fillAndStroke('#FEF3C7', '#D97706');
  doc.circle(sealX, sealY, 26).lineWidth(1).stroke('#0B1F4D');
  doc
    .font('Helvetica-Bold')
    .fontSize(8)
    .fillColor('#0B1F4D')
    .text('OFFICIAL', sealX - 24, sealY - 11, { width: 48, align: 'center' });
  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor('#B45309')
    .text('VERIFIED', sealX - 24, sealY, { width: 48, align: 'center' });
  doc
    .font('Helvetica')
    .fontSize(6.5)
    .fillColor('#475569')
    .text('AUTHENTIC', sealX - 24, sealY + 11, { width: 48, align: 'center' });

  // Scannable QR Code on bottom right
  const qrSize = 72;
  const qrX = w - 56 - qrSize;
  const qrY = footerY - 2;
  doc.rect(qrX - 4, qrY - 4, qrSize + 8, qrSize + 8).fillAndStroke('#FFFFFF', '#CBD5E1');
  doc.image(qrBuffer, qrX, qrY, { width: qrSize, height: qrSize });
  doc
    .font('Helvetica-Bold')
    .fontSize(7.5)
    .fillColor('#0B1F4D')
    .text('SCAN TO VERIFY', qrX - 8, qrY + qrSize + 7, { width: qrSize + 16, align: 'center' });

  doc.end();
};

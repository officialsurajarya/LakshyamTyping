import crypto from 'crypto';
import PDFDocument from 'pdfkit';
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

export const streamCertificatePDF = (cert, res) => {
  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margin: 40,
  });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="LakshyamTyping-Certificate-${cert.certificateId}.pdf"`
  );

  doc.pipe(res);

  const w = doc.page.width;
  const h = doc.page.height;

  // Outer & inner decorative borders (Navy Blue + Golden Yellow)
  doc.rect(24, 24, w - 48, h - 48).lineWidth(4).stroke('#0B1F4D');
  doc.rect(34, 34, w - 68, h - 68).lineWidth(1.5).stroke('#F59E0B');

  // Header brand
  doc
    .font('Helvetica-Bold')
    .fontSize(26)
    .fillColor('#1D4ED8')
    .text('Lakshyam Typing', 0, 72, { align: 'center' });

  doc
    .font('Helvetica')
    .fontSize(11)
    .fillColor('#64748B')
    .text('BILINGUAL TYPING ACADEMY  •  TYPE FASTER • LEARN BETTER • IMPROVE TOGETHER', 0, 104, {
      align: 'center',
    });

  // Certificate Title
  doc
    .font('Helvetica-Bold')
    .fontSize(34)
    .fillColor('#101827')
    .text('CERTIFICATE OF ACHIEVEMENT', 0, 148, { align: 'center' });

  doc
    .font('Helvetica')
    .fontSize(14)
    .fillColor('#475569')
    .text('This certifies that', 0, 204, { align: 'center' });

  // Recipient
  doc
    .font('Helvetica-Bold')
    .fontSize(32)
    .fillColor('#7C3AED')
    .text(cert.recipientName, 0, 234, { align: 'center' });

  // Achievement
  doc
    .font('Helvetica-Bold')
    .fontSize(18)
    .fillColor('#101827')
    .text(cert.title, 0, 286, { align: 'center' });

  doc
    .font('Helvetica')
    .fontSize(13)
    .fillColor('#334155')
    .text(cert.achievementText, 110, 318, { width: w - 220, align: 'center' });

  // Verified metrics box
  const boxY = 378;
  doc.roundedRect(150, boxY, w - 300, 78, 8).fillAndStroke('#F8FAFC', '#CBD5E1');

  doc
    .font('Helvetica-Bold')
    .fontSize(20)
    .fillColor('#2563EB')
    .text(`${cert.verifiedWPM} WPM`, 170, boxY + 18, { width: 160, align: 'center' });
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#64748B')
    .text('VERIFIED SPEED', 170, boxY + 46, { width: 160, align: 'center' });

  doc
    .font('Helvetica-Bold')
    .fontSize(20)
    .fillColor('#16A34A')
    .text(`${cert.verifiedAccuracy}%`, 340, boxY + 18, { width: 160, align: 'center' });
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#64748B')
    .text('VERIFIED ACCURACY', 340, boxY + 46, { width: 160, align: 'center' });

  const dateStr = new Date(cert.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  doc
    .font('Helvetica-Bold')
    .fontSize(15)
    .fillColor('#101827')
    .text(dateStr, 510, boxY + 21, { width: 165, align: 'center' });
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#64748B')
    .text('ISSUED DATE', 510, boxY + 46, { width: 165, align: 'center' });

  // Footer
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#64748B')
    .text(`Certificate ID: ${cert.certificateId}`, 60, h - 78, { align: 'left' });

  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor('#101827')
    .text('Lakshyam Typing Verification Board', w - 260, h - 78, { width: 200, align: 'right' });

  doc.end();
};

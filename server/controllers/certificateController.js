import Certificate from '../models/Certificate.js';
import {
  checkCertificateEligibility,
  issueVerifiedCertificate,
  streamCertificatePDF,
} from '../services/certificateService.js';

export const getCertificates = async (req, res, next) => {
  try {
    const { catalog, existingCerts } = await checkCertificateEligibility(req.user);
    res.json({
      success: true,
      certificates: existingCerts,
      eligibility: catalog,
    });
  } catch (err) {
    next(err);
  }
};

export const generateCertificate = async (req, res, next) => {
  try {
    const { type } = req.body;
    const certificate = await issueVerifiedCertificate(req.user, type);
    res.status(201).json({
      success: true,
      message: 'Verified certificate issued successfully.',
      certificate,
    });
  } catch (err) {
    next(err);
  }
};

export const getCertificateById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const cert = id.match(/^[0-9a-fA-F]{24}$/)
      ? await Certificate.findById(id).lean()
      : await Certificate.findOne({ certificateId: id }).lean();

    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found.' });
    }
    res.json({ success: true, certificate: cert });
  } catch (err) {
    next(err);
  }
};

export const downloadCertificatePDF = async (req, res, next) => {
  try {
    const { id } = req.params;
    const cert = id.match(/^[0-9a-fA-F]{24}$/)
      ? await Certificate.findById(id).lean()
      : await Certificate.findOne({ certificateId: id }).lean();

    if (!cert) {
      return res.status(404).json({ success: false, message: 'Certificate not found.' });
    }
    const origin =
      process.env.CLIENT_URL?.split(',')[0]?.trim() ||
      (req.get('host') ? `${req.protocol}://${req.get('host')}` : '');
    await streamCertificatePDF(cert, res, origin);
  } catch (err) {
    next(err);
  }
};

import { Router } from 'express';
import {
  getCertificates,
  generateCertificate,
  getCertificateById,
  downloadCertificatePDF,
} from '../controllers/certificateController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, getCertificates);
router.post('/generate', protect, generateCertificate);
router.get('/:id', getCertificateById);
router.get('/:id/pdf', downloadCertificatePDF);

export default router;

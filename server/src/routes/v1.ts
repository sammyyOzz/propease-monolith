import express from 'express';
import authRoutes from '../modules/auth/auth.routes';
import propertyRoutes from '../modules/properties/property.routes';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/properties', propertyRoutes);

export default router;

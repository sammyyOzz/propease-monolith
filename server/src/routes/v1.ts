import express from 'express';
import authRoutes from '../modules/auth/auth.routes';
import propertyRoutes from '../modules/properties/property.routes';
import unitRoutes from '../modules/units/unit.routes';
import tenantRoutes from '../modules/tenants/tenant.routes';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/properties', propertyRoutes);
router.use('/units', unitRoutes);
router.use('/tenants', tenantRoutes);

export default router;

import express from 'express';
import authRoutes from '../modules/auth/auth.routes';
import propertyRoutes from '../modules/properties/property.routes';
import unitRoutes from '../modules/units/unit.routes';
import tenantRoutes from '../modules/tenants/tenant.routes';
import applicationRoutes from '../modules/applications/application.routes';
import paymentRoutes from '../modules/payments/payment.routes';
import payoutRoutes from '../modules/payouts/payout.routes';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/properties', propertyRoutes);
router.use('/units', unitRoutes);
router.use('/tenants', tenantRoutes);
router.use('/applications', applicationRoutes);
router.use('/payments', paymentRoutes);
router.use('/payouts', payoutRoutes);

export default router;

import express from 'express';
import authRoutes from '../modules/auth/auth.routes';
import propertyRoutes from '../modules/properties/property.routes';
import unitRoutes from '../modules/units/unit.routes';
import tenantRoutes from '../modules/tenants/tenant.routes';
import applicationRoutes from '../modules/applications/application.routes';
import paymentRoutes from '../modules/payments/payment.routes';
import payoutRoutes from '../modules/payouts/payout.routes';
import expenseRoutes from '../modules/expenses/expense.routes';
import vendorRoutes from '../modules/vendors/vendor.routes';
import serviceRequestRoutes from '../modules/service-requests/service-request.routes';
import inspectionRoutes from '../modules/inspections/inspection.routes';
import screeningRoutes from '../modules/screenings/screening.routes';
import documentRoutes from '../modules/documents/document.routes';
import conversationRoutes from '../modules/conversations/conversation.routes';
import dashboardRoutes from '../modules/dashboard/dashboard.routes';
import userRoutes from '../modules/users/user.routes';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/properties', propertyRoutes);
router.use('/units', unitRoutes);
router.use('/tenants', tenantRoutes);
router.use('/applications', applicationRoutes);
router.use('/payments', paymentRoutes);
router.use('/payouts', payoutRoutes);
router.use('/expenses', expenseRoutes);
router.use('/vendors', vendorRoutes);
router.use('/service-requests', serviceRequestRoutes);
router.use('/inspections', inspectionRoutes);
router.use('/screenings', screeningRoutes);
router.use('/documents', documentRoutes);
router.use('/conversations', conversationRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/users', userRoutes);

export default router;

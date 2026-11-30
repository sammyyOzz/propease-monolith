import { Request, Response } from 'express';
import asyncHandler from '../../utils/async-handler';
import paymentService from './payment.service';
import { PaymentFrequency } from './payment.schedule';
import { InvoiceStatus } from './payment.types';

class PaymentController {
  getPlans = asyncHandler(async (req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      data: paymentService.getPlans(),
    });
  });

  getQuote = asyncHandler(async (req: Request, res: Response) => {
    const { period, frequency, interestPercent, schedule } = await paymentService.getQuote(
      req.user!,
      req.query.tenancyId as string,
      req.query.frequency as PaymentFrequency,
    );

    res.status(200).json({
      success: true,
      data: { quote: { ...period, frequency, interestPercent, ...schedule } },
    });
  });

  createInvoice = asyncHandler(async (req: Request, res: Response) => {
    const invoice = await paymentService.createInvoice(
      req.user!,
      req.body.tenancyId,
      req.body.frequency,
    );

    res.status(201).json({
      success: true,
      message: 'Payment plan created',
      data: { invoice },
    });
  });

  getMyInvoices = asyncHandler(async (req: Request, res: Response) => {
    const invoices = await paymentService.getMyInvoices(req.user!, req.query.tenancyId as string);

    res.status(200).json({
      success: true,
      data: { invoices },
    });
  });

  getPaymentHistory = asyncHandler(async (req: Request, res: Response) => {
    const payments = await paymentService.getPaymentHistory(
      req.user!,
      req.query.tenancyId as string,
    );

    res.status(200).json({ success: true, data: { payments } });
  });

  getInvoices = asyncHandler(async (req: Request, res: Response) => {
    const filters = {
      propertyId: req.query.propertyId as string | undefined,
      status: req.query.status as InvoiceStatus | undefined,
    };
    const pagination = {
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 10,
    };

    const result = await paymentService.getInvoices(req.user!, filters, pagination);

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  payInstallment = asyncHandler(async (req: Request, res: Response) => {
    const result = await paymentService.payInstallment(
      req.user!,
      req.params.id,
      req.params.installmentId,
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  verifyPayment = asyncHandler(async (req: Request, res: Response) => {
    const result = await paymentService.verifyPayment(req.user!, req.params.reference);

    res.status(200).json({
      success: true,
      data: result,
    });
  });

  webhook = asyncHandler(async (req: Request, res: Response) => {
    await paymentService.handleWebhook(
      req.rawBody,
      req.headers['x-paystack-signature'] as string | undefined,
      req.body,
    );

    res.sendStatus(200);
  });
}

export const paymentController = new PaymentController();
export default paymentController;

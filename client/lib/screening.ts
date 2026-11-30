import api from './api';
import { urlBuilder } from './query-builder';

/** Open (or reuse) the screening for an applicant or tenant; returns its id. */
export async function openScreening(subject: { applicationId: string } | { tenantId: string }) {
  const response = await api.post<{ data: { screening: { _id: string } } }>(urlBuilder.screenings.open(), subject);
  return response.data.screening._id;
}

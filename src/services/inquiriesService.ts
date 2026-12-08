import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export const INQUIRY_MAX_NAME = 100;
export const INQUIRY_MAX_EMAIL = 160;
export const INQUIRY_MAX_SERVICE = 80;
export const INQUIRY_MAX_INVESTMENT = 40;
export const INQUIRY_MAX_MESSAGE = 2000;
export const INQUIRY_EMAIL_REGEX =
  /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;

export const SERVICE_OPTIONS = [
  'Mobile Hacking & App Security',
  'Web Hacking & Penetration Audit',
  'Cloud Security & Hardening',
  'Ethical Hacking Consultation',
  'Digital Forensics Investigation',
  'Network Security Architecture',
  'Custom Security Project',
] as const;

export const INVESTMENT_OPTIONS = [
  'Under $5,000',
  '$5,000 - $15,000',
  '$15,000 - $30,000',
  '$30,000+',
] as const;

export function getServiceForDisciplineId(disciplineId: string): string {
  switch (disciplineId) {
    case '01':
      return SERVICE_OPTIONS[0];
    case '02':
      return SERVICE_OPTIONS[1];
    case '03':
      return SERVICE_OPTIONS[2];
    case '04':
      return SERVICE_OPTIONS[3];
    case '05':
      return SERVICE_OPTIONS[4];
    case '06':
      return SERVICE_OPTIONS[5];
    default:
      return SERVICE_OPTIONS[6];
  }
}

export interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  serviceNeeded: string;
  estimatedInvestment: string;
  message: string;
  status: 'unread' | 'read';
  createdAtMs: number;
}

export interface InquiryInput {
  name: string;
  email: string;
  serviceNeeded: string;
  estimatedInvestment: string;
  message: string;
}

export function validateInquiryInput(input: InquiryInput): string | null {
  const name = input.name.trim();
  const email = input.email.trim();
  const serviceNeeded = input.serviceNeeded.trim();
  const estimatedInvestment = input.estimatedInvestment.trim();
  const message = input.message.trim();

  if (name.length < 1 || name.length > INQUIRY_MAX_NAME) {
    return `Full name must be between 1 and ${INQUIRY_MAX_NAME} characters.`;
  }
  if (
    email.length < 3 ||
    email.length > INQUIRY_MAX_EMAIL ||
    !INQUIRY_EMAIL_REGEX.test(email)
  ) {
    return 'Please enter a valid email address.';
  }
  if (serviceNeeded.length < 1 || serviceNeeded.length > INQUIRY_MAX_SERVICE) {
    return 'Please select the service you need.';
  }
  if (
    estimatedInvestment.length < 1 ||
    estimatedInvestment.length > INQUIRY_MAX_INVESTMENT
  ) {
    return 'Please select an estimated investment amount.';
  }
  if (message.length < 1 || message.length > INQUIRY_MAX_MESSAGE) {
    return `Project details must be between 1 and ${INQUIRY_MAX_MESSAGE} characters.`;
  }
  return null;
}

export async function submitInquiry(input: InquiryInput): Promise<void> {
  const validationError = validateInquiryInput(input);
  if (validationError) {
    throw new Error(validationError);
  }

  const path = 'inquiries';
  try {
    await addDoc(collection(db, path), {
      name: input.name.trim(),
      email: input.email.trim(),
      serviceNeeded: input.serviceNeeded.trim(),
      estimatedInvestment: input.estimatedInvestment.trim(),
      message: input.message.trim(),
      status: 'unread',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeToInquiries(
  onData: (items: InquiryRecord[]) => void,
  onError: (err: Error) => void,
): () => void {
  const path = 'inquiries';
  const inquiriesQuery = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(50),
  );

  return onSnapshot(
    inquiriesQuery,
    (snapshot) => {
      const items: InquiryRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const createdAtField = data.createdAt;
        let createdAtMs = Date.now();
        if (createdAtField instanceof Timestamp) {
          createdAtMs = createdAtField.toMillis();
        }
        return {
          id: docSnap.id,
          name: typeof data.name === 'string' ? data.name : '',
          email: typeof data.email === 'string' ? data.email : '',
          serviceNeeded:
            typeof data.serviceNeeded === 'string' && data.serviceNeeded
              ? data.serviceNeeded
              : 'General Security Inquiry',
          estimatedInvestment:
            typeof data.estimatedInvestment === 'string' &&
            data.estimatedInvestment
              ? data.estimatedInvestment
              : 'Not specified',
          message: typeof data.message === 'string' ? data.message : '',
          status: data.status === 'read' ? 'read' : 'unread',
          createdAtMs,
        };
      });
      onData(items);
    },
    (error) => {
      onError(error);
      handleFirestoreError(error, OperationType.LIST, path);
    },
  );
}

export async function setInquiryStatus(
  id: string,
  status: 'unread' | 'read',
): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInquiry(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

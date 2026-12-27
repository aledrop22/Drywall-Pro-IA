import { doc, getDoc, getDocFromServer, setDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { clampNumber, GessoCadProject, round2, sanitizeProjectId } from '../types/gessocad';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const COLLECTION_NAME = 'gessocad_projects';

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firestore está offline — usando armazenamento local IndexedDB.');
    }
    return false;
  }
}

function toCloudPayload(project: GessoCadProject): GessoCadProject {
  const id = sanitizeProjectId(project.id);
  const hexColor = /^#[0-9a-fA-F]{6}$/.test(project.corLed) ? project.corLed : '#ffd28a';
  const validPlacaTypes = ['ST', 'RU', 'RF', 'Cimentícia', 'Performa'];
  const placaType = validPlacaTypes.includes(project.placaType) ? project.placaType : 'ST';
  const f47: 40 | 60 = project.espacamentoF47Cm === 40 ? 40 : 60;

  return {
    id,
    ...(project.roomId ? { roomId: project.roomId.slice(0, 128) } : {}),
    nomeComodo: (project.nomeComodo || 'Ambiente Drywall').trim().slice(0, 120),
    largura: round2(clampNumber(project.largura, 0.5, 50)),
    comprimento: round2(clampNumber(project.comprimento, 0.5, 50)),
    peDireito: round2(clampNumber(project.peDireito, 2.0, 12)),
    rebaixo: round2(clampNumber(project.rebaixo, 0.03, 1.5)),
    larguraSanca: round2(clampNumber(project.larguraSanca, 0.1, 2.5)),
    ledAtivo: Boolean(project.ledAtivo),
    corLed: hexColor,
    ledIntensidade: round2(clampNumber(project.ledIntensidade, 0, 5)),
    ledTemperaturaK: Math.round(clampNumber(project.ledTemperaturaK, 2200, 7000)),
    placaType,
    placaLargura: round2(clampNumber(project.placaLargura, 0.3, 3)),
    placaComprimento: round2(clampNumber(project.placaComprimento, 0.3, 5)),
    margemPerda: round2(clampNumber(project.margemPerda, 0, 50)),
    precoPorM2: round2(clampNumber(project.precoPorM2, 0, 10000)),
    espacamentoF47Cm: f47,
    mostrarParedes: Boolean(project.mostrarParedes),
    mostrarGradeF47: Boolean(project.mostrarGradeF47),
    mostrarLaje: Boolean(project.mostrarLaje),
    possuiTabica: Boolean(project.possuiTabica),
    opacidadePlanta: round2(clampNumber(project.opacidadePlanta, 0, 1)),
    atualizadoEm: new Date().toISOString().slice(0, 40),
  };
}

export async function syncGessoCadProjectToFirestore(
  project: GessoCadProject
): Promise<GessoCadProject> {
  const payload = toCloudPayload(project);
  const path = `${COLLECTION_NAME}/${payload.id}`;
  try {
    await setDoc(doc(db, COLLECTION_NAME, payload.id), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadGessoCadProjectFromFirestore(
  projectId: string
): Promise<GessoCadProject | null> {
  const safeId = sanitizeProjectId(projectId);
  const path = `${COLLECTION_NAME}/${safeId}`;
  try {
    const snap = await getDoc(doc(db, COLLECTION_NAME, safeId));
    return snap.exists() ? (snap.data() as GessoCadProject) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

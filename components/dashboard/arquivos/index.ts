import { DocumentsCard } from "./documents-card";
import { DocumentsList } from "./documents-list";
import { MeusArquivos } from "./drive/meus-arquivos";
import { ReceivedShare } from "./compartilhados/received-share";
import { SharesContent } from "./compartilhados/shares-content";
import { Inbox } from "./inbox";
import { UploadCard } from "./upload-card";
import { VisaoGeral } from "./visao-geral";
import { ShortcutsCard } from "./shortcuts-card";
import { DisciplineSelect } from "./discipline-select";

export const Arquivos = {
  VisaoGeral: VisaoGeral,
  Upload: UploadCard,
  Inbox,
  DocumentsList,
  MeusArquivos,
  SharesContent,
  ReceivedShare,
  Documents: DocumentsCard,
  Shortcuts: ShortcutsCard,
  DisciplineSelect,
};

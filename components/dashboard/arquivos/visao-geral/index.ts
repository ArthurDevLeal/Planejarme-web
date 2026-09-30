import { DocumentsCard } from "./documents-card";
import { DocumentsTable } from "./documents-table";
import { InboxCard } from "./inbox-card";
import { ResourceLinks } from "./resource-links";
import { SearchDialog } from "./search-dialog";
import { UploadCard } from "./upload-card";
import { VisaoGeralSearch } from "./visao-geral-search";

export const VisaoGeral = {
  Search: VisaoGeralSearch,
  Table: DocumentsTable,
  SearchDialog,
  Inbox: InboxCard,
  Upload: UploadCard,
  ResourceLinks,
  Documents: DocumentsCard,
};

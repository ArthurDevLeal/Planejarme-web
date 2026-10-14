import { ArquivosProvider } from "./context";
import { ArquivosHeaderActions } from "./header-actions";
import { InboxCard } from "./inbox-card";
import { ResourceLinks } from "./resource-links";
import { SearchDialog } from "./search-dialog";
import { VisaoGeralSearch } from "./visao-geral-search";

export const VisaoGeral = {
  Root: ArquivosProvider,
  Actions: ArquivosHeaderActions,
  Search: VisaoGeralSearch,
  SearchDialog,
  Inbox: InboxCard,
  ResourceLinks,
};

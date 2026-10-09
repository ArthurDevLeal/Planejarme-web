import { IconCloudUpload } from "@tabler/icons-react";

export function UploadCard() {
  return (
    <div className="flex min-w-0 w-full flex-col items-center justify-center rounded-3xl border border-dashed border-primary bg-primary/20 p-6 text-center">
      <IconCloudUpload className="text-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        Arraste e solte seus PDFs aqui ou clique para selecionar
      </p>
      <p className="text-xs text-muted-foreground/70">
        Tamanho máximo de 10 MB por arquivo (.pdf, .docx, .png, .jpg)
      </p>
    </div>
  );
}

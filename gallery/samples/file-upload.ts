// Generated from `../pages/file-upload.tsx` and `tests/samples/file_upload.rs` by `website/scripts/samples.ts`.

export default {
  overview: {
    tsx: `import { signal, Text, View } from "nsh";
import {
  FileUpload,
  FileUploadDescription,
  FileUploadDropzone,
  type FileUploadFiles,
  FileUploadItem,
  FileUploadList,
  FileUploadTitle,
} from "nsh-ui";

function names(e: FileUploadFiles): string[] {
  return [
    ...e.files.map((f) => f.name),
    ...e.tooLarge.map((f) => \`\${f.name} (too large)\`),
    ...e.uris.map((uri) => decodeURIComponent(uri.split("/").pop() ?? uri)),
  ];
}

export function FileUploadOverview() {
  const files = signal<string[]>(["quarterly-report.pdf", "notes.txt"]);
  const opened = signal("");
  const add = (e: FileUploadFiles) => files.set([...files(), ...names(e)]);
  const remove = (name: string) => files.set(files().filter((f) => f !== name));
  return (
    <View class="w-full sm:max-w-[480px] gap-2">
      <FileUpload
        multiple
        limit={5}
        maxSize={10 * 1024 * 1024}
        accept={[{ name: "Documents", extensions: ["pdf", "txt", "docx"] }]}
        onFiles={add}
      >
        <FileUploadDropzone size={files().length ? "sm" : "md"}>
          <FileUploadTitle>
            {files().length ? "Upload more" : "Drop files or click to choose"}
          </FileUploadTitle>
          <FileUploadDescription>
            PDF, text or Word, up to 10 MB each
          </FileUploadDescription>
        </FileUploadDropzone>
        <FileUploadList>
          {files().map((name) => (
            <FileUploadItem
              openable
              removable
              removeAccessibilityLabel={\`Remove \${name}\`}
              onOpen={() => opened.set(name)}
              onRemove={() => remove(name)}
            >
              {name}
            </FileUploadItem>
          ))}
        </FileUploadList>
      </FileUpload>
      <Text class="text-xs text-muted-foreground">
        {opened() ? \`Opened \${opened()}\` : "Press a name to open it."}
      </Text>
    </View>
  );
}`,
    rust: ``,
  },

  sizes: {
    tsx: `import { View } from "nsh";
import {
  FileUpload,
  FileUploadDescription,
  FileUploadDropzone,
  FileUploadTitle,
  type Size,
} from "nsh-ui";

const sizes: Size[] = ["sm", "md", "lg"];

export function FileUploadSizes() {
  return (
    <View class="gap-4">
      {sizes.map((size) => (
        <FileUpload onFiles={() => {}}>
          <FileUploadDropzone size={size}>
            <FileUploadTitle>Drop files or click to choose</FileUploadTitle>
            <FileUploadDescription>
              Any file, up to 256 MB
            </FileUploadDescription>
          </FileUploadDropzone>
        </FileUpload>
      ))}
    </View>
  );
}`,
    rust: ``,
  },

  tile: {
    tsx: `import { signal, Text, View } from "nsh";
import { FileUpload, type FileUploadFiles, FileUploadTrigger } from "nsh-ui";

function names(e: FileUploadFiles): string[] {
  return [
    ...e.files.map((f) => f.name),
    ...e.tooLarge.map((f) => \`\${f.name} (too large)\`),
    ...e.uris.map((uri) => decodeURIComponent(uri.split("/").pop() ?? uri)),
  ];
}

export function FileUploadTile() {
  const photos = signal<string[]>(["beach.jpg"]);
  return (
    <View class="flex-row flex-wrap gap-2">
      {photos().map((name) => (
        <View class="size-20 items-center justify-center rounded-lg bg-muted px-1">
          <Text class="truncate text-xs text-muted-foreground">{name}</Text>
        </View>
      ))}
      <FileUpload
        multiple
        limit={3 - photos().length}
        disabled={photos().length >= 3}
        accept={[
          { name: "Images", extensions: ["png", "jpg", "jpeg", "heic"] },
        ]}
        onFiles={(e) => photos.set([...photos(), ...names(e)].slice(0, 3))}
      >
        <FileUploadTrigger accessibilityLabel="Add photos">{\`\${photos().length}/3\`}</FileUploadTrigger>
      </FileUpload>
    </View>
  );
}`,
    rust: ``,
  },

  invalid: {
    tsx: `import {
  FileUpload,
  FileUploadDescription,
  FileUploadDropzone,
  FileUploadTitle,
} from "nsh-ui";

export function FileUploadInvalid() {
  return (
    <FileUpload invalid onFiles={() => {}}>
      <FileUploadDropzone>
        <FileUploadTitle>Add the signed contract</FileUploadTitle>
        <FileUploadDescription>A PDF is required</FileUploadDescription>
      </FileUploadDropzone>
    </FileUpload>
  );
}`,
    rust: ``,
  },

  disabled: {
    tsx: `import {
  FileUpload,
  FileUploadDescription,
  FileUploadDropzone,
  FileUploadTitle,
} from "nsh-ui";

export function FileUploadDisabled() {
  return (
    <FileUpload disabled onFiles={() => {}}>
      <FileUploadDropzone>
        <FileUploadTitle>Uploads are paused</FileUploadTitle>
        <FileUploadDescription>Try again later</FileUploadDescription>
      </FileUploadDropzone>
    </FileUpload>
  );
}`,
    rust: ``,
  },

  loading: {
    tsx: `import {
  FileUpload,
  FileUploadDescription,
  FileUploadDropzone,
  FileUploadTitle,
} from "nsh-ui";

export function FileUploadLoading() {
  return (
    <FileUpload loading onFiles={() => {}}>
      <FileUploadDropzone>
        <FileUploadTitle>Uploading…</FileUploadTitle>
        <FileUploadDescription>2 of 3 files</FileUploadDescription>
      </FileUploadDropzone>
    </FileUpload>
  );
}`,
    rust: ``,
  },

  dense: {
    tsx: `import {
  FileUpload,
  FileUploadDescription,
  FileUploadDropzone,
  FileUploadTitle,
  ThemeScope,
} from "nsh-ui";

export function FileUploadDense() {
  return (
    <ThemeScope
      tokens={{
        "file-upload-height-md": "96px",
        "file-upload-padding": "8px",
        "file-upload-icon-size": "16px",
      }}
    >
      <FileUpload onFiles={() => {}}>
        <FileUploadDropzone>
          <FileUploadTitle>Drop a file</FileUploadTitle>
          <FileUploadDescription>Or click to choose</FileUploadDescription>
        </FileUploadDropzone>
      </FileUpload>
    </ThemeScope>
  );
}`,
    rust: ``,
  },
};

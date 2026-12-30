//! The File Upload page's examples.

samples! {
    overview: FileUploadOverview,
    sizes: FileUploadSizes,
    tile: FileUploadTile,
    invalid: FileUploadInvalid,
    disabled: FileUploadDisabled,
    loading: FileUploadLoading,
    dense: FileUploadDense,
}

mod overview {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        FileUploadFiles, FileUploadFilter, Size, file_upload,
        file_upload_description, file_upload_dropzone, file_upload_item,
        file_upload_list, file_upload_title,
    };

    fn names(e: &FileUploadFiles) -> Vec<SharedString> {
        let files = e.files.iter().map(|f| f.name.clone());
        let large = e
            .too_large
            .iter()
            .map(|f| format!("{} (too large)", f.name));
        // A dropped file is its URL: the name is the last part.
        let dropped = e.uris.iter().map(|uri| match uri.rsplit_once('/') {
            Some((_, name)) => name.replace("%20", " "),
            None => uri.clone(),
        });
        files.chain(large).chain(dropped).map(Into::into).collect()
    }

    #[component]
    pub fn FileUploadOverview() -> impl IntoElement {
        let files = signal(vec![
            SharedString::from("quarterly-report.pdf"),
            SharedString::from("notes.txt"),
        ]);
        let opened = signal(SharedString::default());
        let any = move || files.with(|f| !f.is_empty());
        view()
            .w_full()
            .max_w(px(480.0))
            .gap_2()
            .child(
                file_upload()
                    .multiple(true)
                    .limit(5)
                    .max_size(Some(10 * 1024 * 1024))
                    .accept(vec![FileUploadFilter::new(
                        "Documents",
                        ["pdf", "txt", "docx"],
                    )])
                    .on_files(move |e: &FileUploadFiles| {
                        files.update(|files| files.extend(names(e)));
                    })
                    .child(
                        file_upload_dropzone()
                            .size(move || if any() { Size::Sm } else { Size::Md })
                            .child(file_upload_title().child(text(move || {
                                if any() {
                                    "Upload more"
                                } else {
                                    "Drop files or click to choose"
                                }
                            })))
                            .child(
                                file_upload_description()
                                    .child("PDF, text or Word, up to 10 MB each"),
                            ),
                    )
                    .child(file_upload_list().child(each(
                        files,
                        |name| name.clone(),
                        move |name, _| {
                            file_upload_item()
                                .openable(true)
                                .removable(true)
                                .remove_accessibility_label(move || {
                                    Some(format!("Remove {}", name.get()).into())
                                })
                                .on_open(move || opened.set(name.get()))
                                .on_remove(move || {
                                    let gone = name.get();
                                    files.update(|f| f.retain(|n| *n != gone));
                                })
                                .child(text(name))
                        },
                    ))),
            )
            .child(
                text(move || {
                    opened.with(|name| {
                        if name.is_empty() {
                            "Press a name to open it.".to_owned()
                        } else {
                            format!("Opened {name}")
                        }
                    })
                })
                .text_xs()
                .text_color(move || theme().muted_foreground),
            )
    }
}

mod sizes {
    use nsh_core::prelude::*;
    use nsh_ui::{
        Size, file_upload, file_upload_description, file_upload_dropzone,
        file_upload_title,
    };

    #[component]
    pub fn FileUploadSizes() -> impl IntoElement {
        view()
            .gap_4()
            .children([Size::Sm, Size::Md, Size::Lg].map(|size| {
                file_upload().child(
                    file_upload_dropzone()
                        .size(size)
                        .child(
                            file_upload_title()
                                .child("Drop files or click to choose"),
                        )
                        .child(
                            file_upload_description()
                                .child("Any file, up to 256 MB"),
                        ),
                )
            }))
    }
}

mod tile {
    use nsh_base::theme;
    use nsh_core::prelude::*;
    use nsh_ui::{
        FileUploadFiles, FileUploadFilter, file_upload, file_upload_trigger,
    };

    const LIMIT: usize = 3;

    fn names(e: &FileUploadFiles) -> Vec<SharedString> {
        let files = e.files.iter().map(|f| f.name.clone());
        let large = e
            .too_large
            .iter()
            .map(|f| format!("{} (too large)", f.name));
        // A dropped file is its URL: the name is the last part.
        let dropped = e.uris.iter().map(|uri| match uri.rsplit_once('/') {
            Some((_, name)) => name.replace("%20", " "),
            None => uri.clone(),
        });
        files.chain(large).chain(dropped).map(Into::into).collect()
    }

    #[component]
    pub fn FileUploadTile() -> impl IntoElement {
        let photos = signal(vec![SharedString::from("beach.jpg")]);
        let count = move || photos.with(Vec::len);
        view()
            .flex_row()
            .flex_wrap()
            .gap_2()
            .child(each(
                photos,
                |name| name.clone(),
                |name, _| {
                    view()
                        .size_20()
                        .items_center()
                        .justify_center()
                        .rounded_lg()
                        .bg(move || theme().muted)
                        .px_1()
                        .child(
                            text(name)
                                .truncate()
                                .text_xs()
                                .text_color(move || theme().muted_foreground),
                        )
                },
            ))
            .child(
                file_upload()
                    .multiple(true)
                    .limit(move || (LIMIT - count()) as u32)
                    .disabled(move || count() >= LIMIT)
                    .accept(vec![FileUploadFilter::new(
                        "Images",
                        ["png", "jpg", "jpeg", "heic"],
                    )])
                    .on_files(move |e: &FileUploadFiles| {
                        photos.update(|photos| {
                            photos.extend(names(e));
                            photos.truncate(LIMIT);
                        });
                    })
                    .child(
                        file_upload_trigger()
                            .accessibility_label("Add photos")
                            .child(text(move || format!("{}/{LIMIT}", count()))),
                    ),
            )
    }
}

mod invalid {
    use nsh_core::prelude::*;
    use nsh_ui::{
        file_upload, file_upload_description, file_upload_dropzone,
        file_upload_title,
    };

    #[component]
    pub fn FileUploadInvalid() -> impl IntoElement {
        file_upload().invalid(true).child(
            file_upload_dropzone()
                .child(file_upload_title().child("Add the signed contract"))
                .child(file_upload_description().child("A PDF is required")),
        )
    }
}

mod disabled {
    use nsh_core::prelude::*;
    use nsh_ui::{
        file_upload, file_upload_description, file_upload_dropzone,
        file_upload_title,
    };

    #[component]
    pub fn FileUploadDisabled() -> impl IntoElement {
        file_upload().disabled(true).child(
            file_upload_dropzone()
                .child(file_upload_title().child("Uploads are paused"))
                .child(file_upload_description().child("Try again later")),
        )
    }
}

mod loading {
    use nsh_core::prelude::*;
    use nsh_ui::{
        file_upload, file_upload_description, file_upload_dropzone,
        file_upload_title,
    };

    #[component]
    pub fn FileUploadLoading() -> impl IntoElement {
        file_upload().loading(true).child(
            file_upload_dropzone()
                .child(file_upload_title().child("Uploading…"))
                .child(file_upload_description().child("2 of 3 files")),
        )
    }
}

mod dense {
    use nsh_core::prelude::*;
    use nsh_ui::{
        ScopeTokens, file_upload, file_upload_description, file_upload_dropzone,
        file_upload_title, theme_scope,
    };

    #[component]
    pub fn FileUploadDense() -> impl IntoElement {
        theme_scope()
            .tokens(
                ScopeTokens::new()
                    .set("file-upload-height-md", "96px")
                    .set("file-upload-padding", "8px")
                    .set("file-upload-icon-size", "16px"),
            )
            .child(
                file_upload().child(
                    file_upload_dropzone()
                        .child(file_upload_title().child("Drop a file"))
                        .child(
                            file_upload_description().child("Or click to choose"),
                        ),
                ),
            )
    }
}

# Obsidian and brand-specific workspace

The user uses a Human Readable vault with Social Medias/ and individual human-readable brand folders. Discover actual local roots; do not assume an absolute path. Reuse existing folder names, including shared brand folders if explicitly authorized, and do not rename, restructure or split them. Use separate local staging for research before selection. After approval, use the private Obsidian brand folder as the canonical human-readable record and mirror non-secret documentation/assets to the local workspace when distinct. If both paths resolve to the same directory, no redundant copy is needed.

## Brand folder
- README.md — **canonical private credential record and overview**.
- Accounts & Passwords.md — optional existing note, non-secret account metadata or pointer to README; preserve existing contents, do not copy secrets into it.
- Brand Kit.md — approved identity and copy.
- Buffer.md or existing Buffer Accounts.md — non-secret connection and API metadata/pointer.
- Object Storage.md — only if approved and relevant; non-secret provider, bucket, endpoint, region, limits, permissions and test metadata.
- Hark Pro.md — only if approved and relevant; non-secret account/setup metadata.
- Setup Report.md — results without secrets.
- Research/ — discovery evidence and rankings.
- Assets/ — actual final artwork and source files.
- .state/ — setup-state.json and redacted action log.

Create only needed files. Preserve existing naming conventions and contents. Existing service-specific notes are not a license to create more integrations.

## Strict path isolation
Before every write, establish the authorized canonical Social Medias root and exact brand root; verify resolved destination is within that brand root. Reject absolute child paths, traversal, symbolic links, junctions/reparse points and unexpected aliases; verify existing parent components and final target. Recheck immediately before writes and use safe atomic replacement where supported. Do not write to another brand, root-level Accountant.md, global Accounts.md, Passwords.md, or unrelated README even if a filename matches. Never select by basename alone. Use a per-brand lock, merge existing Markdown sections without deleting data, and stop for ambiguous folder ownership or concurrent modification. Do not overwrite an existing conflicting record. Never commit runtime brand data or actual credentials to the skill repo.

## README credential contract (mandatory)
Save **every newly generated account password and requested API key in the brand's own README.md itself** (not a global file, separate password note, Windows Credential Manager or state). The README includes brand/Gmail/profile, per-service username, login email, URL, stable ID where visible, authentication method, newly generated password (when applicable), status, creation date; Buffer key actual value, name, scope/permissions, creation/expiry, account-level exposure and verification status. Save immediately when generated, even if signup is pending; reconcile pending entries after checking live state. For approved object storage, also store the actual newly generated access-key ID and secret access key or equivalent API credentials in the same private README, with provider, bucket, scope, expiry and endpoint. For Hark Pro, record the newly generated password only if independent password signup is supported and used; otherwise record the login method without inventing a password. Do not upload the credential-bearing README or secrets to object storage or Hark. Never invent values or record a Google password that was not created by this skill. Existing secrets elsewhere must not be automatically moved/deleted. Do not store OTPs, recovery codes, cookies, browser sessions or OAuth tokens. No duplication of newly generated secrets into service notes.

Plaintext README storage is the user's requested tradeoff. Before writing secrets, confirm it is a private local location, not a public/shared/repository path, and that access and sync/backup behavior are understood. Prefer restrictive file and directory permissions, verify NTFS ACL on Windows or owner-only permissions on Unix. A .gitignore is not encryption and does not protect previously tracked files. Ensure README and any secret-bearing backups are excluded from Git, ordinary sync, indexing/export and other unintended replication. Non-secret files may sync; if vault sync cannot exclude the README, require the user's separate informed approval of that exposure or block secret storage until a private brand location is available. Never silently copy secret-bearing README to a second workspace or public vault. No Windows Credential Manager requirement. No secrets in chat, logs, screenshots, state, shell output, reports or Git; avoid tool calls that expose secret values in logs. When execution cannot write privately, let the user enter the values directly in the same private README and verify only completion/metadata.

Do not print a secret to validate it. Verify presence and authenticated operation without displaying value. If exposed, advise rotation/revocation and remove exposed copies where possible, without claiming history deletion. Keep non-secret backups only; do not create plaintext secret backup copies by default.

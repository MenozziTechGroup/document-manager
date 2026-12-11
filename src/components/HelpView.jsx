// In-app help / user guide. Written for techs using DocCenter cold.
const RED = 'var(--mits-red)'

function Section({ title, children }) {
  return (
    <section className="mb-7">
      <h2 className="text-sm font-semibold mb-2 pb-1 border-b" style={{ color: 'var(--mits-charcoal)', borderColor: '#e5e7eb' }}>{title}</h2>
      <div className="space-y-2 text-sm" style={{ color: '#374151' }}>{children}</div>
    </section>
  )
}
function Q({ q, children }) {
  return (
    <div>
      <div className="font-medium" style={{ color: 'var(--mits-charcoal)' }}>{q}</div>
      <div className="text-xs mt-0.5" style={{ color: '#6b7280', lineHeight: 1.6 }}>{children}</div>
    </div>
  )
}

export default function HelpView() {
  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="px-4 py-3 border-b" style={{ borderColor: '#e5e7eb', background: 'white' }}>
        <h1 className="font-semibold text-base" style={{ color: 'var(--mits-charcoal)' }}>Help &amp; Guide</h1>
        <div className="text-xs mt-0.5" style={{ color: '#6b7280' }}>How DocCenter works and how to get things done</div>
      </div>

      <div className="p-6 max-w-2xl">

        <Section title="The big picture">
          <Q q="What is DocCenter?">
            A central place to find, organize, and run your MITS documents — Runbooks, SOPs, Checklists,
            Client Guides, Scripts, Letters, and more. The document <em>files</em> stay in your SharePoint folder;
            DocCenter adds the organization on top (tags, descriptions, review dates, playbooks) and shares it
            across the team.
          </Q>
          <Q q="Where do the files actually live?">
            In <strong>one master library in SharePoint</strong>, synced down to a local folder on each PC. DocCenter
            never moves or stores the files — it reads and opens them from your local synced copy, and edits flow back
            up to SharePoint for everyone. Each machine's folder path differs (it's under your own user profile), but
            it's the same shared library.
          </Q>
          <Q q="Is this shared with the team?">
            Yes. Everyone signs in, and the library organization, playbooks, and in-progress runs are shared live.
            Your vault folder path and a few personal settings stay on your own machine.
          </Q>
        </Section>

        <Section title="Getting started">
          <Q q="Sign in">
            Use your DocCenter email + password. You stay signed in on that machine. Set your name under
            Settings → Your Name so the activity log shows who did what.
          </Q>
          <Q q="Point at your vault">
            First make sure the MITS documents library is <strong>synced to your PC</strong>: in SharePoint, open the
            library and click <strong>Sync</strong> (or "Add shortcut to OneDrive"). Once it's syncing, go to
            <strong> Settings → Vault Folder → Browse</strong> and select that local folder. Your path will look
            different from your teammates' (it's under your own user profile) — that's expected; it's the same shared
            library. The library uses subfolders named after the categories (Runbooks, SOPs, Checklists, Client Guides,
            Scripts, Letters) so documents get categorized automatically.
          </Q>
          <Q q="Sync Vault">
            Click <strong>Sync Vault</strong> to scan that folder and pull documents into the library. Run it again
            anytime you add or change files in SharePoint — it adds new ones, re-links moved/renamed files to their
            existing info, and never touches the files themselves.
          </Q>
        </Section>

        <Section title="Documents">
          <Q q="Why two files per document (Word + PDF)?">
            The <strong>.docx is the editable master</strong>; the <strong>.pdf is the read-only copy</strong> for safe
            reading and sharing. DocCenter pairs them into one entry. <strong>Open PDF</strong> opens the read-only
            copy; <strong>Edit Source</strong> opens the Word file when you intend to make changes. (A Word-only
            document just shows a single "Open Document" button.)
          </Q>
          <Q q="Adding a document">
            Use <strong>Add Document</strong>, or simply <strong>drag a file onto the window</strong>. Pick a category
            and DocCenter files it into the right SharePoint subfolder for you. For a Word doc you can tick
            "Also create a PDF copy" to generate the read-only PDF automatically.
          </Q>
          <Q q="Doc ID, Domain, Audience">
            <strong>Doc ID</strong> is a stable handle like <span style={{ fontFamily: 'monospace' }}>SOP-MDM-003</span>
            (use Suggest, or type your established ID). <strong>Domain</strong> is the tool/area (Hornetsecurity, M365,
            DNSFilter…) and lets you browse across types. <strong>Audience</strong> marks a doc Internal or Client-facing.
          </Q>
          <Q q="Doc ID, version & effective date come from the file">
            Every <strong>Sync Vault</strong> reads each document's own properties and cover page (or a script's
            <span style={{ fontFamily: 'monospace' }}> # Version / # Updated</span> header) and fills in its Doc ID, version,
            effective date and status (Approved → Active), and fills a blank Domain from the Doc ID. The file is the record, so these fields are locked in the
            edit form when the file provides them. A copy that hasn't finished syncing (an older version) never rolls a
            document back, and archived documents stay archived. Use <strong>Reload from file</strong> on one document
            without a full sync. A warning shows when the filename's Doc ID differs from the document's.
          </Q>
          <Q q="Description, version notes, review date, tags & source link from the file">
            Files built to the house standards also carry their details in their properties: the summary
            (<span style={{ fontFamily: 'monospace' }}>DocSummary</span>) becomes the <strong>Description</strong>, the
            Comments field (the newest change line) becomes <strong>Version notes</strong>,{' '}
            <span style={{ fontFamily: 'monospace' }}>DocReviewBy</span> the <strong>Review date</strong>,{' '}
            <span style={{ fontFamily: 'monospace' }}>DocTags</span> the <strong>Tags</strong> and{' '}
            <span style={{ fontFamily: 'monospace' }}>DocSource</span> the <strong>Source chat link</strong>. Scripts use
            <span style={{ fontFamily: 'monospace' }}> # Description / # Changes / # Tags / # Review By / # Source</span> header
            lines. These fill a blank field, and replace it when a newer version of the file arrives; otherwise what you
            typed is kept. Tags are only added, never removed, and match the spelling of a tag you already have.
          </Q>
          <Q q="When does the “new documents” banner go away?">
            After a sync, the banner counts new documents that still lack a <strong>Description</strong>,{' '}
            <strong>Version notes</strong>, a <strong>Review date</strong> or at least one <strong>Tag</strong> (the source
            link is optional). Each card in the New Documents list shows what it still needs; the banner clears itself
            once every one is filled in, or click Dismiss. Only the Title is required to save.
          </Q>
          <Q q="Doc ID Registry">
            The <strong>Doc ID Registry</strong> (sidebar) is the master list behind IDX-IT-001: type and domain codes,
            every ID ever issued, retired IDs, open registry issues and the folder map. In the document form,
            <strong> Reserve next</strong> claims the next free number in that type and domain so nobody else gets it;
            release it from the registry if you don't use it. Saving checks the Doc ID: duplicates, retired IDs and
            unregistered codes are refused; a filename that doesn't follow DOC-ID_Title is only a warning. Superseding a
            document with a new ID retires the old one. <strong>Sync Vault</strong> records every filed document's ID
            too: an ID the registry hasn't seen is added as Filed, and a Reserved, Unlocated or Outside entry whose
            document is now in the library becomes Filed. <strong>Export for IDX-IT-001</strong> writes the registry
            JSON the IDX-IT-001 document is built from.
          </Q>
          <Q q="Open issues">
            The registry's <strong>Open Issues</strong> tab holds Doc ID decisions waiting on someone (a reclassification,
            a gap in a series). Use <strong>+ Add issue</strong> to record one, and <strong>Resolve</strong> to close it
            with a note; resolved issues stay on record. Issues show on every signed-in machine as soon as they're added.
          </Q>
          <Q q="Updating a PDF after a new version">
            DocCenter makes each PDF from its Word file. When a new .docx replaces the old one in SharePoint, the PDF
            beside it still shows the earlier version: the document's panel says so, and the registry's Health tab lists
            it. Click <strong>Update PDF</strong> and DocCenter rebuilds the PDF from the current .docx, replacing the old
            one. There's no need to delete anything first. Every PDF DocCenter makes has bookmarks for the document's
            headings (the outline or bookmarks panel in your PDF viewer), and links inside the document, such as the
            handbook's contents and Back to contents links, stay clickable.
          </Q>
          <Q q="Registry health & the Excel inventory">
            The registry's <strong>Health</strong> tab lists where the registry and what's filed disagree: duplicate IDs,
            retired IDs on live documents, IDs the registry never recorded, ledger entries with no document, files missing
            on this machine, filename/ID mismatches and documents in the wrong type folder — with Open and one-click fixes
            where one is safe. <strong>Export to Excel</strong> (Registry or Settings) saves the live inventory plus every
            registry sheet and the health report in one workbook.
          </Q>
          <Q q="Review dates & version notes">
            Set a <strong>review date</strong> to get reminded (and flagged on the dashboard) when a doc is due for a
            refresh. Paste a changelog into <strong>Version notes</strong> when you update a version, and the
            <strong> Source chat link</strong> lets you jump back to the Claude conversation that built it.
          </Q>
          <Q q="Superseding an old version">
            When a new document replaces an older one, open the <strong>new</strong> one and click
            <strong> Replaces an older version…</strong>, then pick the old one. Before anything changes, DocCenter shows
            which document will be archived (old) and which replaces it (current); <strong>Swap</strong> fixes a pick made the
            wrong way round. The old document is archived with a note, and if its Doc ID differs, that ID is retired in the
            registry. Files aren't touched.
          </Q>
          <Q q="Scripts">
            PowerShell and other scripts are first-class. They show a dark terminal icon, an <strong>Open in Editor</strong>
            button (opens safely in an editor, never runs), and a <strong>Copy contents</strong> action to paste into a terminal.
          </Q>
          <Q q="Spreadsheets">
            Excel workbooks (.xlsx and .xlsm) in the library are documents too, with a green icon and an
            <strong> Excel</strong> filter. Their Doc ID, version and status come from the workbook's file properties
            (DocID, DocVersion, DocStatus), the same ones Word documents carry, and their text is searchable.
            DocCenter's own Excel exports are ignored by the scan.
          </Q>
        </Section>

        <Section title="Finding & organizing">
          <Q q="Search">
            Press <strong>Ctrl+K</strong> (or click the bar) to search. It matches titles, tags, Doc IDs, descriptions —
            and the <strong>text inside</strong> your documents.
          </Q>
          <Q q="Browse">
            The dashboard's <strong>Browse Library</strong> toggle switches between By Type, By Domain, and By Client.
            The sidebar mirrors these. Inside a list, use <strong>Sort</strong> and <strong>Filters</strong> (status,
            file type, needs-review).
          </Q>
          <Q q="Favorites & recent">
            Star a document to pin it; recently opened docs appear on the dashboard.
          </Q>
          <Q q="Bulk changes">
            In a document list, click <strong>Select</strong>, tick several docs, then set status/category, add a tag,
            set a review date, add them to a playbook, or remove — all at once.
          </Q>
        </Section>

        <Section title="Playbooks (run a workflow)">
          <Q q="What's a playbook?">
            An ordered, phased bundle of documents for a repeatable job (e.g. client onboarding). It's a checklist of
            <em>which documents to follow, in what order</em> — the steps themselves live in the documents it references.
          </Q>
          <Q q="Phases">
            Documents are grouped into <strong>Prep → Execute → Verify → Handoff</strong>, and each is marked Required or
            Conditional. Build a playbook under Playbooks → Manage: add documents, set their phase/order, toggle required.
          </Q>
          <Q q="Running one">
            Click <strong>Start</strong>, enter the client + ticket, and you get a tracked checklist with progress, an
            "up next" marker, and Open buttons. Your progress saves and is visible to the team, so anyone can pick it up.
            In-progress runs sit at the top of the Playbooks screen for quick resume.
          </Q>
        </Section>

        <Section title="Settings">
          <Q q="What's there">
            Your account + sign out, your name (for the activity log), the vault folder, an optional SharePoint link
            (for "Copy SharePoint link"), metadata backup, the search index rebuild, CSV export of the library, the tag
            library, and a one-time "Migrate local library to cloud" for a machine's existing data.
          </Q>
          <Q q="Activity log">
            A running record of changes on this machine (edits, imports, syncs, playbook activity), attributed to your name.
          </Q>
        </Section>

        <Section title="Good to know">
          <Q q="The app needs internet to load the shared library">
            It's online-first. If it can't reach the library you'll see a Retry screen. Your files in SharePoint are
            always available locally regardless.
          </Q>
          <Q q="First-run Windows warning">
            On install, Windows SmartScreen may warn ("unknown publisher") — that's expected for now; choose
            More info → Run anyway. The app updates itself automatically after that.
          </Q>
          <Q q="Need a hand?">
            Ask Michael, or check the project docs (BACKEND_SETUP.md / RELEASING.md) for the technical side.
          </Q>
        </Section>

      </div>
    </div>
  )
}

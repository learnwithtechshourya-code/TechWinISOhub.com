import tutorialUsbInstall from '../assets/images/tutorial_usb_install_1798278497294.jpg';
import tutorialPcOptimize from '../assets/images/tutorial_pc_optimize_1798278494879.jpg';
import tutorialSecurityShield from '../assets/images/tutorial_security_shield_1798278497495.jpg';
import tutorialPartitionDrive from '../assets/images/tutorial_partition_drive_1798278496916.jpg';
import tutorialDualBoot from '../assets/images/tutorial_dual_boot_1798278496441.jpg';
import virtualUsbWin11 from '../assets/images/virtual_usb_win11_pro_1798278924439.jpg';
import virtualUsbMultiboot from '../assets/images/virtual_usb_multiboot_1798278925413.jpg';
import virtualUsbRecovery from '../assets/images/virtual_usb_recovery_kit_1798278925358.jpg';

export type WindowsVariant = 'win11' | 'win10' | 'win81' | 'win7';

export interface WindowsIsoItem {
  id: WindowsVariant;
  name: string;
  tagline: string;
  description: string;
  version: string;
  build: string;
  architecture: string;
  fileSize: string;
  releaseDate: string;
  supportStatus: string;
  sourceLabel: string;
  officialUrl: string;
  editions: string[];
  requirements: {
    label: string;
    value: string;
  }[];
  verifyCommand: string;
  notes: string;
}

export interface SoftwareApp {
  name: string;
  description: string;
  license: string;
  platform: string;
  url: string;
}

export type SoftwareCategoryId =
  | 'browsers'
  | 'productivity'
  | 'security'
  | 'utilities'
  | 'multimedia'
  | 'system-tools';

export interface SoftwareCategory {
  id: SoftwareCategoryId;
  name: string;
  shortDescription: string;
  longDescription: string;
  featuredTools: string[];
  apps: SoftwareApp[];
}

export interface TutorialStep {
  title: string;
  body: string;
  command?: string;
}

export interface TutorialItem {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  published: string;
  image: string;
  imageAlt: string;
  intro: string;
  steps: TutorialStep[];
  tip: string;
}

export const WINDOWS_ISOS: WindowsIsoItem[] = [
  {
    id: 'win11',
    name: 'Windows 11',
    tagline: 'Current Generation Desktop OS',
    description:
      'Refined glass-like interface, built-in hardware security with TPM 2.0, Snap Layouts, and DirectStorage performance for modern PCs.',
    version: 'Version 24H2',
    build: 'Build 26100',
    architecture: '64-bit (x64) · ARM64',
    fileSize: '5.4 GB approx.',
    releaseDate: 'Oct 2024',
    supportStatus: 'Actively Supported',
    sourceLabel: 'Microsoft Official Download',
    officialUrl: 'https://www.microsoft.com/software-download/windows11',
    editions: ['Home', 'Pro', 'Education', 'Enterprise (Evaluation)'],
    requirements: [
      { label: 'Processor', value: '1 GHz+ dual-core 64-bit compatible CPU' },
      { label: 'Memory', value: '4 GB RAM (8 GB+ recommended)' },
      { label: 'Storage', value: '64 GB or larger SSD' },
      { label: 'Firmware', value: 'UEFI, Secure Boot capable' },
      { label: 'Security', value: 'Trusted Platform Module (TPM) 2.0' },
      { label: 'Graphics', value: 'DirectX 12 compatible with WDDM 2.0' },
    ],
    verifyCommand: 'Get-FileHash -Path ".\\Win11_24H2_English_x64.iso" -Algorithm SHA256',
    notes:
      'Direct download via Microsoft Software Download portal. Always verify your ISO hash after download and match the edition to your existing digital license.',
  },
  {
    id: 'win10',
    name: 'Windows 10',
    tagline: 'Proven Productivity & Compatibility',
    description:
      'Widely trusted across enterprise and home hardware with broad legacy driver compatibility and a familiar Start menu experience.',
    version: 'Version 22H2',
    build: 'Build 19045',
    architecture: '64-bit (x64) · 32-bit (x86)',
    fileSize: '5.7 GB approx.',
    releaseDate: 'Oct 2022',
    supportStatus: 'Mainstream End: Oct 2025',
    sourceLabel: 'Microsoft Official Download',
    officialUrl: 'https://www.microsoft.com/software-download/windows10',
    editions: ['Home', 'Pro', 'Home Single Language', 'Education'],
    requirements: [
      { label: 'Processor', value: '1 GHz or faster compatible processor' },
      { label: 'Memory', value: '2 GB RAM for 64-bit (4 GB+ recommended)' },
      { label: 'Storage', value: '32 GB or larger storage drive' },
      { label: 'Firmware', value: 'UEFI or Legacy BIOS' },
      { label: 'Graphics', value: 'DirectX 9 or later with WDDM 1.0 driver' },
      { label: 'Display', value: '800 × 600 minimum resolution' },
    ],
    verifyCommand: 'Get-FileHash -Path ".\\Win10_22H2_English_x64v1.iso" -Algorithm SHA256',
    notes:
      'Available directly through Microsoft Media Creation Tool or ISO download page. For machines connected to the internet after end of support, upgrading to Windows 11 or enrolling in Extended Security Updates is recommended.',
  },
  {
    id: 'win81',
    name: 'Windows 8.1',
    tagline: 'Legacy Modern Tile Architecture',
    description:
      'Lightweight hybrid operating system tailored for older laptops, touch tablets, and legacy software compatibility testing in isolated environments.',
    version: 'Update 3',
    build: 'Build 9600',
    architecture: '64-bit (x64) · 32-bit (x86)',
    fileSize: '4.1 GB approx.',
    releaseDate: 'Nov 2014',
    supportStatus: 'End of Support (Jan 2023)',
    sourceLabel: 'Microsoft Lifecycle Info',
    officialUrl: 'https://learn.microsoft.com/en-us/lifecycle/products/windows-81',
    editions: ['Core', 'Pro', 'Enterprise (Legacy)'],
    requirements: [
      { label: 'Processor', value: '1 GHz with PAE, NX, and SSE2 support' },
      { label: 'Memory', value: '2 GB RAM for 64-bit / 1 GB for 32-bit' },
      { label: 'Storage', value: '20 GB available disk space' },
      { label: 'Graphics', value: 'DirectX 9 device with WDDM driver' },
      { label: 'Firmware', value: 'UEFI or Legacy BIOS' },
      { label: 'Display', value: '1024 × 768 minimum resolution' },
    ],
    verifyCommand: 'Get-FileHash -Path ".\\Win8.1_English_x64.iso" -Algorithm SHA256',
    notes:
      'Windows 8.1 reached end of extended support in January 2023 and no longer receives security updates. Recommended strictly for offline virtual machines, archival recovery, or legacy hardware testing.',
  },
  {
    id: 'win7',
    name: 'Windows 7',
    tagline: 'Classic Aero Desktop Era',
    description:
      'Iconic Aero Glass desktop remembered for simplicity and low resource overhead. Ideal reference for offline archival preservation and VMs.',
    version: 'Service Pack 1',
    build: 'Build 7601',
    architecture: '64-bit (x64) · 32-bit (x86)',
    fileSize: '3.1 GB approx.',
    releaseDate: 'Feb 2011',
    supportStatus: 'End of Support (Jan 2020)',
    sourceLabel: 'Microsoft Lifecycle Info',
    officialUrl: 'https://learn.microsoft.com/en-us/lifecycle/products/windows-7',
    editions: ['Home Premium', 'Professional', 'Ultimate (Legacy)'],
    requirements: [
      { label: 'Processor', value: '1 GHz or faster x86 or x64 processor' },
      { label: 'Memory', value: '2 GB RAM for 64-bit / 1 GB for 32-bit' },
      { label: 'Storage', value: '20 GB available hard disk space' },
      { label: 'Graphics', value: 'DirectX 9 graphics with WDDM 1.0 driver' },
      { label: 'Firmware', value: 'Legacy BIOS (CSM for UEFI systems)' },
      { label: 'Display', value: '800 × 600 minimum resolution' },
    ],
    verifyCommand: 'Get-FileHash -Path ".\\en_windows_7_professional_sp1_x64.iso" -Algorithm SHA256',
    notes:
      'Windows 7 is retired from public download on Microsoft’s consumer site and no longer receives patches. Only use verified retail/licensed media inside isolated offline virtual machines for legacy software.',
  },
];

export const SOFTWARE_CATEGORIES: SoftwareCategory[] = [
  {
    id: 'browsers',
    name: 'Browsers',
    shortDescription: 'Fast, privacy-respecting web browsers built for modern standards and tab efficiency.',
    longDescription:
      'Modern web browsers tuned for low memory overhead, built-in tracking protection, crisp rendering engines, and dependable security patch cycles.',
    featuredTools: ['Firefox', 'Brave', 'Chrome', 'Edge'],
    apps: [
      {
        name: 'Mozilla Firefox',
        description: 'Open-source browser backed by a non-profit with strong tracking protection and customizable privacy controls.',
        license: 'Free · Open Source',
        platform: 'Windows 10 / 11',
        url: 'https://www.mozilla.org/firefox/',
      },
      {
        name: 'Brave Browser',
        description: 'Chromium-based browser featuring native ad and tracker blocking for faster page loads and reduced bandwidth.',
        license: 'Free · Open Source',
        platform: 'Windows 10 / 11',
        url: 'https://brave.com/',
      },
      {
        name: 'Google Chrome',
        description: 'Widely adopted browser offering seamless cross-device sync, extensive web extension support, and fast JS performance.',
        license: 'Freeware',
        platform: 'Windows 10 / 11',
        url: 'https://www.google.com/chrome/',
      },
      {
        name: 'Microsoft Edge',
        description: 'Native Windows browser featuring vertical tabs, sleeping tabs for lower RAM usage, and enterprise security integration.',
        license: 'Freeware',
        platform: 'Windows 10 / 11',
        url: 'https://www.microsoft.com/edge',
      },
    ],
  },
  {
    id: 'productivity',
    name: 'Productivity',
    shortDescription: 'Document suites, code editors, note-taking workspaces, and daily focus tools.',
    longDescription:
      'Reliable tools for writing documents, editing code, organizing notes, and collaborating across projects without unnecessary subscription bloat.',
    featuredTools: ['LibreOffice', 'VS Code', 'Obsidian', 'PowerToys'],
    apps: [
      {
        name: 'LibreOffice',
        description: 'Full-featured open-source office suite supporting DOCX, XLSX, PPTX, and OpenDocument formats cleanly.',
        license: 'Free · Open Source',
        platform: 'Windows 10 / 11',
        url: 'https://www.libreoffice.org/',
      },
      {
        name: 'Visual Studio Code',
        description: 'Lightweight extensible code editor with integrated terminal, Git workflows, debugging, and IntelliSense.',
        license: 'Free · MIT License',
        platform: 'Windows 10 / 11',
        url: 'https://code.visualstudio.com/',
      },
      {
        name: 'Obsidian',
        description: 'Local-first Markdown knowledge base with linked notes, graph view, and full ownership of plain text files.',
        license: 'Free for Personal Use',
        platform: 'Windows 10 / 11',
        url: 'https://obsidian.md/',
      },
      {
        name: 'Microsoft PowerToys',
        description: 'Official collection of utilities including FancyZones window tiling, PowerToys Run launcher, and Color Picker.',
        license: 'Free · Open Source',
        platform: 'Windows 10 / 11',
        url: 'https://learn.microsoft.com/en-us/windows/powertoys/',
      },
    ],
  },
  {
    id: 'security',
    name: 'Security',
    shortDescription: 'Password managers, malware scanners, and encryption tools to safeguard your PC.',
    longDescription:
      'Practical defensive software focused on credential hygiene, disk encryption, and lightweight on-demand scanning alongside Microsoft Defender.',
    featuredTools: ['Bitwarden', 'Malwarebytes', 'VeraCrypt', 'KeePassXC'],
    apps: [
      {
        name: 'Bitwarden',
        description: 'Audited open-source password manager with end-to-end encrypted vault sync across desktop and mobile devices.',
        license: 'Free · Open Source',
        platform: 'Windows 10 / 11',
        url: 'https://bitwarden.com/',
      },
      {
        name: 'Malwarebytes Free',
        description: 'Reliable on-demand scanner that detects adware, potentially unwanted programs, and stubborn malware threats.',
        license: 'Freemium',
        platform: 'Windows 10 / 11',
        url: 'https://www.malwarebytes.com/',
      },
      {
        name: 'VeraCrypt',
        description: 'Industry-respected open-source disk and container encryption utility for protecting sensitive drives and archives.',
        license: 'Free · Open Source',
        platform: 'Windows 7–11',
        url: 'https://www.veracrypt.fr/',
      },
      {
        name: 'KeePassXC',
        description: 'Offline cross-platform password vault storing encrypted databases locally with hardware key support.',
        license: 'Free · Open Source',
        platform: 'Windows 10 / 11',
        url: 'https://keepassxc.org/',
      },
    ],
  },
  {
    id: 'utilities',
    name: 'Utilities',
    shortDescription: 'Bootable USB creators, file archivers, instant search, and everyday helpers.',
    longDescription:
      'Tiny, ultra-fast desktop essentials every Windows installation benefits from on day one — zero adware, zero heavy background agents.',
    featuredTools: ['Rufus', '7-Zip', 'Everything', 'Ventoy'],
    apps: [
      {
        name: 'Rufus',
        description: 'Fast, lightweight utility to format and create bootable USB flash drives from Windows or Linux ISO files.',
        license: 'Free · Open Source',
        platform: 'Windows 8–11',
        url: 'https://rufus.ie/',
      },
      {
        name: '7-Zip',
        description: 'High-ratio file archiver with native context-menu extraction for ZIP, 7Z, RAR, TAR, and ISO images.',
        license: 'Free · Open Source',
        platform: 'Windows 7–11',
        url: 'https://www.7-zip.org/',
      },
      {
        name: 'Everything',
        description: 'Near-instant filename search engine that indexes NTFS drives in seconds using minimal RAM.',
        license: 'Freeware',
        platform: 'Windows 7–11',
        url: 'https://www.voidtools.com/',
      },
      {
        name: 'Ventoy',
        description: 'Create a single multi-boot USB drive where you simply copy multiple ISO files directly onto the stick.',
        license: 'Free · Open Source',
        platform: 'Windows 7–11',
        url: 'https://www.ventoy.net/',
      },
    ],
  },
  {
    id: 'multimedia',
    name: 'Multimedia',
    shortDescription: 'Universal media players, screen recorders, audio editors, and image viewers.',
    longDescription:
      'Play any codec cleanly, capture crisp screen tutorials, edit podcasts, and organize photo libraries without clunky bundled viewers.',
    featuredTools: ['VLC Player', 'OBS Studio', 'Audacity', 'ShareX'],
    apps: [
      {
        name: 'VLC Media Player',
        description: 'Universal open-source media player supporting almost every video and audio format out of the box.',
        license: 'Free · Open Source',
        platform: 'Windows 7–11',
        url: 'https://www.videolan.org/vlc/',
      },
      {
        name: 'OBS Studio',
        description: 'Studio-grade screen recording and live streaming application with customizable scenes and hardware encoding.',
        license: 'Free · Open Source',
        platform: 'Windows 10 / 11',
        url: 'https://obsproject.com/',
      },
      {
        name: 'Audacity',
        description: 'Multi-track audio editor and recorder ideal for voice cleanup, podcast editing, and quick sound trims.',
        license: 'Free · Open Source',
        platform: 'Windows 10 / 11',
        url: 'https://www.audacityteam.org/',
      },
      {
        name: 'ShareX',
        description: 'Advanced screenshot capture, scrolling window grab, annotation editor, and GIF recorder for Windows.',
        license: 'Free · Open Source',
        platform: 'Windows 10 / 11',
        url: 'https://getsharex.com/',
      },
    ],
  },
  {
    id: 'system-tools',
    name: 'System Tools',
    shortDescription: 'Hardware diagnostics, SSD health monitors, disk usage maps, and cleanup tools.',
    longDescription:
      'Inspect CPU temperatures, track NVMe wear levels, visualize what eats disk space, and diagnose Windows startup bottlenecks.',
    featuredTools: ['HWiNFO', 'CrystalDiskInfo', 'WizTree', 'Sysinternals'],
    apps: [
      {
        name: 'HWiNFO',
        description: 'Comprehensive hardware analysis, sensor monitoring, and reporting tool for CPUs, GPUs, memory, and motherboards.',
        license: 'Free for Personal Use',
        platform: 'Windows 7–11',
        url: 'https://www.hwinfo.com/',
      },
      {
        name: 'CrystalDiskInfo',
        description: 'S.M.A.R.T. health and temperature monitor for SSDs, NVMe drives, and traditional hard disks.',
        license: 'Free · Open Source',
        platform: 'Windows 7–11',
        url: 'https://crystalmark.info/en/software/crystaldiskinfo/',
      },
      {
        name: 'WizTree',
        description: 'Ultra-fast disk space analyzer that reads the NTFS Master File Table to map large folders in seconds.',
        license: 'Free for Personal Use',
        platform: 'Windows 7–11',
        url: 'https://diskanalyzer.com/',
      },
      {
        name: 'Microsoft Sysinternals',
        description: 'Official suite of advanced troubleshooting tools including Process Explorer, Autoruns, and RAMMap.',
        license: 'Freeware',
        platform: 'Windows 10 / 11',
        url: 'https://learn.microsoft.com/en-us/sysinternals/',
      },
    ],
  },
];

export const TUTORIALS: TutorialItem[] = [
  {
    id: 'bootable-usb-rufus',
    category: 'Installation',
    title: 'How to Create a Bootable Windows 11 USB Drive with Rufus',
    excerpt:
      'Step-by-step instructions to prepare a UEFI GPT installer flash drive cleanly in under ten minutes.',
    readTime: '6 min read',
    published: 'Jan 2026',
    image: tutorialUsbInstall,
    imageAlt: 'Brushed aluminum USB flash drive beside a modern dark laptop on a navy desk',
    intro:
      'A clean USB installation is the most reliable way to deploy Windows 11 on a new SSD or refresh a sluggish PC. Using Rufus ensures fast write speeds and exact GPT/UEFI compatibility.',
    steps: [
      {
        title: '1. Download the official ISO and Rufus',
        body: 'Fetch the Windows 11 disk image from Microsoft’s official software download portal and grab the latest portable Rufus executable. Use an 8 GB or larger USB 3.0 flash drive with no important files on it.',
      },
      {
        title: '2. Configure partition scheme and target system',
        body: 'Launch Rufus, select your USB device under Device, and click SELECT to pick the downloaded ISO. Set Partition scheme to GPT and Target system to UEFI (non CSM) for modern motherboards.',
      },
      {
        title: '3. Start imaging and verify completion',
        body: 'Click START, review the customization options prompt, and confirm that existing data on the USB stick will be erased. Wait for the status bar to turn ready before safely ejecting.',
      },
      {
        title: '4. Boot from the USB drive',
        body: 'Restart your PC and tap your manufacturer boot menu key (typically F12, F11, F8, or Esc). Choose the entry prefixed with UEFI followed by your USB flash drive name.',
      },
    ],
    tip: 'Always double-check your drive letter before starting Rufus so you never accidentally target an external backup HDD.',
  },
  {
    id: 'verify-iso-sha256',
    category: 'Security',
    title: 'Verify Windows ISO Integrity Using SHA-256 Checksums',
    excerpt:
      'Confirm your downloaded disk image has not been corrupted or tampered with using a built-in PowerShell command.',
    readTime: '4 min read',
    published: 'Dec 2025',
    image: tutorialSecurityShield,
    imageAlt: 'Faceted dark glass prism illuminated with glowing electric blue and cyan edges',
    intro:
      'Before installing any operating system, verifying the SHA-256 checksum guarantees bit-for-bit integrity against the publisher’s reference value and prevents subtle installation errors.',
    steps: [
      {
        title: '1. Open Windows Terminal or PowerShell',
        body: 'Press Win + X and choose Terminal (or Windows PowerShell). Navigate to the folder containing your downloaded ISO file.',
        command: 'cd $HOME\\Downloads',
      },
      {
        title: '2. Calculate the SHA-256 hash',
        body: 'Run the native Get-FileHash cmdlet against your ISO filename. Computing the hash of a 5 GB file typically takes 10 to 25 seconds on an NVMe SSD.',
        command: 'Get-FileHash -Path ".\\Win11_24H2_English_x64.iso" -Algorithm SHA256',
      },
      {
        title: '3. Compare against the official hash',
        body: 'Compare the resulting 64-character hexadecimal string character by character against the hash published on the official Microsoft download page (case does not matter).',
      },
    ],
    tip: 'If even a single character differs, delete the ISO immediately and re-download over a wired or stable network connection.',
  },
  {
    id: 'optimize-windows-11-speed',
    category: 'Performance',
    title: 'Essential Post-Install Windows 11 Optimization Checklist',
    excerpt:
      'Trim startup delays, tune power plans, and reclaim background resources without breaking core Windows updates.',
    readTime: '7 min read',
    published: 'Dec 2025',
    image: tutorialPcOptimize,
    imageAlt: 'Minimalist dark desk setup with ultrawide monitor showing blue light waves',
    intro:
      'Aggressive third-party "debloat" scripts often break Windows Store apps and future updates. These safe, reversible settings deliver a snappier desktop while preserving system stability.',
    steps: [
      {
        title: '1. Audit Startup apps in Task Manager',
        body: 'Open Task Manager with Ctrl + Shift + Esc, switch to the Startup apps tab, and disable non-essential launchers that show High startup impact.',
      },
      {
        title: '2. Update chipset and graphics drivers first',
        body: 'Install the latest motherboard chipset package directly from AMD or Intel, followed by your GPU driver, before tweaking system preferences.',
      },
      {
        title: '3. Configure Storage Sense and Power Mode',
        body: 'Enable Storage Sense under Settings → System → Storage to clear temporary installer leftovers automatically, and choose Balanced or Best performance on plugged-in desktops.',
      },
      {
        title: '4. Verify system file health',
        body: 'After major cumulative updates, confirm the Windows component store is clean with DISM and SFC.',
        command: 'sfc /scannow',
      },
    ],
    tip: 'Create a quick System Restore Point before making registry or advanced driver changes so you can roll back cleanly.',
  },
  {
    id: 'ssd-gpt-partitioning',
    category: 'Hardware',
    title: 'Understanding MBR vs. GPT Partitions on Modern NVMe SSDs',
    excerpt:
      'Learn why GPT is required for UEFI boot, Secure Boot, drives over 2 TB, and Windows 11 upgrades.',
    readTime: '5 min read',
    published: 'Nov 2025',
    image: tutorialPartitionDrive,
    imageAlt: 'Macro photograph of a sleek matte black NVMe M.2 SSD under electric blue rim lighting',
    intro:
      'Choosing the wrong partition style often triggers the dreaded "Windows cannot be installed to this disk" alert. Here is what separates MBR from GPT and how to inspect your drive safely.',
    steps: [
      {
        title: '1. Check your current disk partition style',
        body: 'Right-click Start → Disk Management, right-click Disk 0, select Properties, and open the Volumes tab to check whether Partition style reads GUID Partition Table (GPT) or Master Boot Record (MBR).',
      },
      {
        title: '2. Know when GPT is mandatory',
        body: 'GPT supports volumes larger than 2 TB, up to 128 primary partitions, redundant header checksums, and native UEFI boot required by Windows 11 and Secure Boot.',
      },
      {
        title: '3. Convert MBR to GPT without data loss',
        body: 'On Windows 10/11 systems, Microsoft provides mbr2gpt.exe. Always validate first before running the conversion command, and keep a backup beforehand.',
        command: 'mbr2gpt /validate /allowFullOS',
      },
    ],
    tip: 'After converting a boot drive from MBR to GPT, remember to switch your BIOS boot mode from Legacy/CSM to pure UEFI on the very next reboot.',
  },
  {
    id: 'dual-boot-setup-guide',
    category: 'Guides',
    title: 'Clean Dual-Boot Setup: Windows 11 Alongside a Second OS',
    excerpt:
      'Plan disk space, EFI bootloaders, and Secure Boot keys so two operating systems coexist cleanly.',
    readTime: '8 min read',
    published: 'Nov 2025',
    image: tutorialDualBoot,
    imageAlt: 'Two parallel floating translucent smoked glass panels with blue and cyan edge lighting',
    intro:
      'Running two operating systems on a single machine is ideal for development, compatibility testing, or separating work from gaming — provided you partition cleanly from the start.',
    steps: [
      {
        title: '1. Shrink space from inside Windows first',
        body: 'Use Disk Management to shrink your primary NTFS partition and leave unallocated space rather than resizing from an external installer, reducing bootloader confusion.',
      },
      {
        title: '2. Disable Fast Startup for shared drives',
        body: 'Windows Fast Startup leaves NTFS partitions in a hibernated state that can block read/write access from a second OS. Disable it under Control Panel → Power Options.',
      },
      {
        title: '3. Keep separate physical SSDs when possible',
        body: 'On desktop PCs with two M.2 slots, installing each OS on its own SSD with its own EFI partition ensures feature updates on one drive never overwrite the other’s boot entry.',
      },
    ],
    tip: 'Keep your BitLocker recovery key backed up in your account or offline before making firmware or partition adjustments.',
  },
];

export interface VirtualUsbVariant {
  id: string;
  label: string;
  price: number;
}

export interface VirtualUsbProduct {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  imageAlt: string;
  format: string;
  includes: string[];
  variants: VirtualUsbVariant[];
}

export const VIRTUAL_USBS: VirtualUsbProduct[] = [
  {
    id: 'win11-boot-kit',
    name: 'Windows 11 Boot & Recovery Kit',
    subtitle: 'UEFI / GPT Ready Virtual USB Image',
    description:
      'Pre-configured virtual USB layout with Rufus deployment presets, WinPE recovery scripts, and an interactive SHA-256 verification checklist.',
    image: virtualUsbWin11,
    imageAlt: 'Sleek matte dark titanium USB-C flash drive glowing with electric blue edge lighting',
    format: 'Digital Toolkit (.img / Preset Pack)',
    includes: [
      'GPT / UEFI boot configuration preset',
      'Automated SHA-256 hash verification script',
      'Driver backup & restore PowerShell helper',
      'Step-by-step clean install PDF quick guide',
    ],
    variants: [
      { id: '32gb', label: '32 GB Layout', price: 19 },
      { id: '64gb', label: '64 GB Layout', price: 24 },
    ],
  },
  {
    id: 'multiboot-toolkit',
    name: 'Multi-Boot Tech Toolkit USB',
    subtitle: 'Ventoy Multi-ISO Workspace',
    description:
      'A sleek custom-themed Ventoy virtual USB template designed for IT techs and enthusiasts managing multiple installer ISOs and rescue utilities on one drive.',
    image: virtualUsbMultiboot,
    imageAlt: 'Brushed obsidian dual-interface USB flash drive illuminated with cyan and electric blue accents',
    format: 'Digital Toolkit (Ventoy Pack)',
    includes: [
      'Custom dark-blue Ventoy boot menu theme',
      'Open-source hardware & SMART diagnostic links',
      'Disk partition & clone workflow templates',
      'Dual-boot UEFI configuration reference sheet',
    ],
    variants: [
      { id: '64gb', label: '64 GB Layout', price: 29 },
      { id: '128gb', label: '128 GB Layout', price: 39 },
    ],
  },
  {
    id: 'google-tv-kit',
    name: 'Google TV Virtual USB Kit',
    subtitle: 'Smart TV Setup & Media Pack',
    description:
      'Virtual USB starter pack for Google TV and Android TV boxes with ADB sideload helpers, clean launcher templates, and network troubleshooting guides.',
    image: virtualUsbRecovery,
    imageAlt: 'Glowing translucent smoked glass storage capsule with electric blue core for Google TV toolkit',
    format: 'Digital Toolkit (Smart TV / ADB Pack)',
    includes: [
      'Safe ADB over Wi-Fi / USB helper scripts',
      'Clean media playback & codec setup guide',
      'TV storage cleanup & cache maintenance tips',
      'HDMI-CEC & Wi-Fi speed troubleshooting checklist',
    ],
    variants: [
      { id: '16gb', label: '16 GB Layout', price: 17 },
      { id: '32gb', label: '32 GB Layout', price: 25 },
    ],
  },
  {
    id: 'system-recovery-kit',
    name: 'System Recovery & Rescue Kit',
    subtitle: 'Boot Repair & WinRE Toolkit',
    description:
      'Focused emergency virtual USB pack for repairing broken bootloaders, running offline SFC/DISM checks, and safely rescuing important files.',
    image: tutorialSecurityShield,
    imageAlt: 'Faceted translucent glass shield prism with glowing blue and cyan edges',
    format: 'Digital Toolkit (Recovery Preset Pack)',
    includes: [
      'Automated BCD & EFI boot repair command sheet',
      'Offline SFC, DISM & CHKDSK helper scripts',
      'WinRE startup recovery walkthrough guide',
      'Safe pre-wipe user file backup checklist',
    ],
    variants: [
      { id: '32gb', label: '32 GB Layout', price: 22 },
      { id: '64gb', label: '64 GB Layout', price: 32 },
    ],
  },
  {
    id: 'linux-dualboot-kit',
    name: 'Dual-Boot & Linux Live Kit',
    subtitle: 'Multi-OS Partition Blueprint',
    description:
      'Everything needed to run Windows cleanly beside a Linux live environment using separate EFI entries, Fast Startup safeguards, and Ventoy menus.',
    image: tutorialDualBoot,
    imageAlt: 'Two parallel floating translucent smoked glass layers symbolizing dual operating systems',
    format: 'Digital Toolkit (Dual-Boot Pack)',
    includes: [
      'Safe shrink & partition spacing blueprint',
      'EFI boot entry & GRUB restore cheat sheet',
      'BitLocker & Fast Startup pre-install checklist',
      'Ubuntu / Fedora / Mint live-USB links',
    ],
    variants: [
      { id: '32gb', label: '32 GB Layout', price: 24 },
      { id: '64gb', label: '64 GB Layout', price: 34 },
    ],
  },
  {
    id: 'ssd-migration-kit',
    name: 'NVMe Backup & Driver Kit',
    subtitle: 'OS Migration & Driver Export Pack',
    description:
      'Streamline fresh Windows installs by exporting working drivers first, validating GPT/UEFI disk layout, and tracking SSD health before migrating.',
    image: tutorialPartitionDrive,
    imageAlt: 'Macro studio photo of a matte black NVMe M.2 solid state drive with blue rim lighting',
    format: 'Digital Toolkit (Migration Script Pack)',
    includes: [
      'One-command PowerShell driver export & restore',
      'MBR-to-GPT pre-conversion validation helper',
      'NVMe S.M.A.R.T. health check guide',
      'Post-install chipset & GPU setup order',
    ],
    variants: [
      { id: '32gb', label: '32 GB Layout', price: 18 },
      { id: '64gb', label: '64 GB Layout', price: 28 },
    ],
  },
];

export type FaqCategory = 'Activation' | 'Bootable USB' | 'Hardware' | 'Safety';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-activation-reinstall',
    category: 'Activation',
    question: 'Do I need to buy a new Windows license after a clean ISO reinstall?',
    answer:
      'No. If your PC already has a genuine Windows 10 or Windows 11 digital license linked to your hardware or Microsoft account, Windows will reactivate automatically once connected to the internet. Simply choose "I don’t have a product key" during setup and install the same edition (Home or Pro) you previously owned.',
  },
  {
    id: 'faq-activation-keys',
    category: 'Activation',
    question: 'Does Tech WinISO Hub provide Windows product keys or activators?',
    answer:
      'No. Tech WinISO Hub strictly links to official Microsoft sources and never distributes cracked software, activators, or unauthorized product keys. You should always activate Windows using a valid retail license, OEM key embedded in your motherboard firmware, or digital license from Microsoft.',
  },
  {
    id: 'faq-usb-size',
    category: 'Bootable USB',
    question: 'What USB flash drive size and tool should I use to make a bootable installer?',
    answer:
      'Use at least an 8 GB USB 3.0 flash drive (16 GB or 32 GB is recommended for extra driver storage). For a single Windows ISO, Rufus or the official Microsoft Media Creation Tool is fastest and simplest. If you want multiple OS installers on one stick, use Ventoy so you can drag and drop ISO files directly.',
  },
  {
    id: 'faq-usb-data-loss',
    category: 'Bootable USB',
    question: 'Will creating a bootable Windows USB erase files on the flash drive?',
    answer:
      'Yes. Tools like Rufus and the Media Creation Tool completely format the target USB drive before writing installation files. Always back up anything important on the USB stick first, and carefully verify the drive letter so you never select an external backup disk by mistake.',
  },
  {
    id: 'faq-hardware-win11',
    category: 'Hardware',
    question: 'What are the key hardware requirements for Windows 11?',
    answer:
      'Windows 11 requires a compatible 64-bit dual-core 1 GHz+ processor, at least 4 GB of RAM (8 GB+ recommended for smooth multitasking), 64 GB of storage (SSD strongly advised), UEFI firmware with Secure Boot capability, TPM 2.0, and DirectX 12 graphics with WDDM 2.0 drivers.',
  },
  {
    id: 'faq-hardware-gpt-mbr',
    category: 'Hardware',
    question: 'Why does Windows Setup say "Windows cannot be installed to this disk"?',
    answer:
      'This error almost always happens when the boot mode of your USB installer (UEFI vs. Legacy BIOS) does not match your drive’s partition style (GPT vs. MBR). Modern Windows 11 installs require UEFI boot mode and a GPT-formatted SSD. You can safely check your disk format in Disk Management or convert MBR to GPT using Microsoft’s built-in mbr2gpt tool.',
  },
  {
    id: 'faq-safety-checksum',
    category: 'Safety',
    question: 'How can I verify that my downloaded Windows ISO file is genuine and uncorrupted?',
    answer:
      'Open Windows Terminal or PowerShell and run Get-FileHash -Path "path-to-your-file.iso" -Algorithm SHA256. Compare the 64-character output against the official hash listed on Microsoft’s download portal. If every character matches, the ISO image is bit-for-bit intact.',
  },
];


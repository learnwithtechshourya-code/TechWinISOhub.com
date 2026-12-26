import tutorialUsbInstall from '../assets/images/tutorial_usb_install_1798278497294.jpg';
import tutorialPcOptimize from '../assets/images/tutorial_pc_optimize_1798278494879.jpg';
import tutorialSecurityShield from '../assets/images/tutorial_security_shield_1798278497495.jpg';
import tutorialPartitionDrive from '../assets/images/tutorial_partition_drive_1798278496916.jpg';
import tutorialDualBoot from '../assets/images/tutorial_dual_boot_1798278496441.jpg';
import virtualUsbWin11 from '../assets/images/virtual_usb_win11_pro_1798278924439.jpg';
import virtualUsbMultiboot from '../assets/images/virtual_usb_multiboot_1798278925413.jpg';
import virtualUsbRecovery from '../assets/images/virtual_usb_recovery_kit_1798278925358.jpg';

export interface MediaPreset {
  key: string;
  label: string;
  src: string;
}

export const MEDIA_PRESETS: MediaPreset[] = [
  { key: 'preset:win11-boot', label: 'Titanium USB-C Drive', src: virtualUsbWin11 },
  { key: 'preset:multiboot', label: 'Multi-Boot Obsidian USB', src: virtualUsbMultiboot },
  { key: 'preset:recovery', label: 'Glass Storage Capsule', src: virtualUsbRecovery },
  { key: 'preset:usb-install', label: 'Aluminum USB & Laptop', src: tutorialUsbInstall },
  { key: 'preset:pc-optimize', label: 'Minimal Desk Setup', src: tutorialPcOptimize },
  { key: 'preset:security-shield', label: 'Blue Security Prism', src: tutorialSecurityShield },
  { key: 'preset:partition-drive', label: 'Matte NVMe M.2 SSD', src: tutorialPartitionDrive },
  { key: 'preset:dual-boot', label: 'Dual Glass Layers', src: tutorialDualBoot },
];

const PRESET_SRC_MAP: Record<string, string> = Object.fromEntries(
  MEDIA_PRESETS.map((p) => [p.key, p.src])
);

const SRC_TO_PRESET_MAP: Record<string, string> = Object.fromEntries(
  MEDIA_PRESETS.map((p) => [p.src, p.key])
);

export function resolveCatalogImage(value: string | undefined): string {
  if (!value) return virtualUsbWin11;
  if (PRESET_SRC_MAP[value]) return PRESET_SRC_MAP[value];
  return value;
}

export function toPresetKeyOrUrl(value: string): string {
  if (value.startsWith('preset:')) return value;
  if (SRC_TO_PRESET_MAP[value]) return SRC_TO_PRESET_MAP[value];
  return value.trim();
}

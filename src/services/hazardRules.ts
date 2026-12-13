export type HazardSeverity = "HIGH" | "CRITICAL" | "SAFE";

export type HazardResult = {
  isHazardous: boolean;
  severity: HazardSeverity;
  warningTitle: string;
  safetyInstructions: string;
};

export type ComponentCategory =
  | "Discrete"
  | "ICs"
  | "Power"
  | "Modules"
  | "Other";

export type ScannedComponent = {
  label: string;
  partNumber: string | null;
  category: ComponentCategory;
  hazard: HazardResult;
};

type HazardRule = {
  id: string;
  keywords: string[];
  severity: Exclude<HazardSeverity, "SAFE">;
  warningTitle: string;
  safetyInstructions: string;
};

const SAFE_RESULT: HazardResult = {
  isHazardous: false,
  severity: "SAFE",
  warningTitle: "No known high-voltage hazard detected",
  safetyInstructions:
    "Still treat unknown e-waste as live until proven otherwise. Unplug it, inspect for damaged insulation, and measure before touching.",
};

const SEVERITY_RANK: Record<HazardSeverity, number> = {
  SAFE: 0,
  HIGH: 1,
  CRITICAL: 2,
};

const HAZARD_RULES: HazardRule[] = [
  {
    id: "crt-high-voltage",
    keywords: [
      "crt",
      "cathode ray",
      "picture tube",
      "flyback",
      "bsc25",
      "anode cap",
      "degaussing",
      "tv tube",
      "crt tv",
      "crt monitor",
    ],
    severity: "CRITICAL",
    warningTitle: "STOP: CRT High-Voltage & Implosion Hazard!",
    safetyInstructions:
      "Do not touch the anode cap or flyback transformer. The tube can retain lethal voltage and may implode if broken. Wear safety glasses, use an insulated discharge tool, and discharge the CRT before removal.",
  },
  {
    id: "microwave-high-voltage",
    keywords: [
      "microwave",
      "magnetron",
      "2m253",
      "hv capacitor",
      "high-voltage capacitor",
      "high voltage capacitor",
      "magnetron transformer",
      "hv transformer",
    ],
    severity: "CRITICAL",
    warningTitle: "STOP: Microwave High-Voltage Capacitor Hazard!",
    safetyInstructions:
      "Unplug the unit and wait. The high-voltage capacitor can retain a lethal charge even after unplugging. Discharge it with an insulated resistor/tool before touching the capacitor, magnetron, or transformer.",
  },
  {
    id: "switching-psu-capacitors",
    keywords: [
      "power supply",
      "power board",
      "psu",
      "smps",
      "switching supply",
      "switching power",
      "atx",
      "electrolytic",
      "bulk cap",
      "bulk capacitor",
      "bulk electrolytic",
      "power capacitor",
      "tv capacitor",
      "large capacitor",
      "capacitor bank",
      "filter capacitor",
      "smoothing capacitor",
      "450v",
      "400v",
      "385v",
      "200v",
      "220uf",
      "470uf",
      "rubycon",
      "nichicon",
      "inverter board",
    ],
    severity: "HIGH",
    warningTitle: "CAUTION: Stored Energy in Electrolytic Capacitors!",
    safetyInstructions:
      "Unplug the board and wait at least 5 minutes. Large bulk capacitors can hold dangerous voltage. Verify 0V with a meter, discharge through an insulated resistor, and never bridge the primary side.",
  },
];

const CATEGORY_RULES: {
  category: ComponentCategory;
  keywords: string[];
}[] = [
  {
    category: "Power",
    keywords: [
      "crt",
      "microwave",
      "magnetron",
      "power supply",
      "power board",
      "psu",
      "smps",
      "flyback",
      "transformer",
      "electrolytic",
      "bulk cap",
      "bulk capacitor",
      "inverter",
      "atx",
      "450v",
      "400v",
      "385v",
      "battery",
    ],
  },
  {
    category: "Modules",
    keywords: [
      "module",
      "esp32",
      "arduino",
      "raspberry",
      "relay",
      "sensor",
      "wifi",
      "wi-fi",
      "bluetooth",
      "display",
    ],
  },
  {
    category: "ICs",
    keywords: [
      "lm7805",
      "lm317",
      "ne555",
      "regulator",
      "op-amp",
      "op amp",
      "microcontroller",
      "eeprom",
      "adc",
      "dac",
      "logic ic",
      " ic ",
      "ic-",
    ],
  },
  {
    category: "Discrete",
    keywords: [
      "mosfet",
      "transistor",
      "diode",
      "resistor",
      "inductor",
      "capacitor",
      "led",
      "zener",
      "thyristor",
      "triac",
    ],
  },
];

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function detectCategory(scannedText: string): ComponentCategory {
  const normalized = normalize(scannedText);

  for (const rule of CATEGORY_RULES) {
    if (rule.keywords.some((keyword) => normalized.includes(keyword))) {
      return rule.category;
    }
  }

  return "Other";
}

function extractLabel(scannedText: string): string {
  const firstLine = scannedText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0);

  const label = firstLine ?? scannedText.trim();
  return label.length > 72 ? `${label.slice(0, 69)}...` : label;
}

function extractPartNumber(scannedText: string): string | null {
  const candidates =
    scannedText.match(/\b[A-Z0-9][A-Z0-9/-]{3,}\b/gi) ?? [];

  return (
    candidates.find((candidate) => {
      const hasLetter = /[A-Z]/i.test(candidate);
      const hasDigit = /\d/.test(candidate);
      const isMeasurement =
        /^\d+(?:\.\d+)?(?:-\d+(?:\.\d+)?)?[A-Z]+$/i.test(candidate);
      const isPackage =
        /^(TO|DO|SOT|SOIC|DIP|QFN|BGA|SMD|TSSOP|MSOP)-\d+/i.test(candidate);

      return hasLetter && hasDigit && !isMeasurement && !isPackage;
    }) ?? null
  );
}

/**
 * Scans OCR text for known high-voltage hazards.
 * When multiple rules match, the highest severity wins.
 */
export function checkSafetyHazard(scannedText: string): HazardResult {
  const normalized = normalize(scannedText);

  if (!normalized) {
    return SAFE_RESULT;
  }

  const matches = HAZARD_RULES.filter((rule) =>
    rule.keywords.some((keyword) => normalized.includes(keyword)),
  );

  if (matches.length === 0) {
    return SAFE_RESULT;
  }

  const highest = matches.reduce((current, rule) =>
    SEVERITY_RANK[rule.severity] > SEVERITY_RANK[current.severity]
      ? rule
      : current,
  );

  return {
    isHazardous: true,
    severity: highest.severity,
    warningTitle: highest.warningTitle,
    safetyInstructions: highest.safetyInstructions,
  };
}

/**
 * Parses simulated/native OCR output into a component result suitable for the
 * scanner result card and the Junk Drawer.
 */
export function parseScannedComponent(
  scannedText: string,
): ScannedComponent | null {
  const trimmed = scannedText.trim();

  if (!trimmed) {
    return null;
  }

  return {
    label: extractLabel(trimmed),
    partNumber: extractPartNumber(trimmed),
    category: detectCategory(trimmed),
    hazard: checkSafetyHazard(trimmed),
  };
}

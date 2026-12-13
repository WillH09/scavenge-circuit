import { create } from "zustand";

import type { InventoryItem, Json } from "../types";

export const INVENTORY_CATEGORIES = [
  "Discrete",
  "ICs",
  "Power",
  "Modules",
  "Other",
] as const;

export type InventoryCategory = (typeof INVENTORY_CATEGORIES)[number];

export type InventoryItemInput = {
  component_name: string;
  category: InventoryCategory;
  qty: number;
  specs: Json;
  is_public: boolean;
};

type InventoryStore = {
  items: InventoryItem[];
  bioTradeLink: string;
  addItem: (input: InventoryItemInput) => void;
  deleteItem: (id: string) => void;
  updateQuantity: (id: string, qty: number) => void;
  toggleVisibility: (id: string) => void;
  setBioTradeLink: (value: string) => void;
};

const LOCAL_USER_ID = "local-user";

function createId() {
  return `local-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 9)}`;
}

const initialItems: InventoryItem[] = [
  {
    id: "demo-esp32",
    user_id: LOCAL_USER_ID,
    component_name: "ESP32-WROOM-32",
    category: "Modules",
    qty: 4,
    is_public: true,
    specs: {
      voltage: "3.3V",
      source: "Smart plugs",
      notes: "Tested and flashed with MicroPython",
    },
    created_at: "2026-11-01T10:00:00.000Z",
  },
  {
    id: "demo-irfz44n",
    user_id: LOCAL_USER_ID,
    component_name: "IRFZ44N MOSFET",
    category: "Discrete",
    qty: 12,
    is_public: false,
    specs: {
      package: "TO-220",
      vds: "55V",
      notes: "Pulled from ATX power supplies",
    },
    created_at: "2026-11-02T14:30:00.000Z",
  },
  {
    id: "demo-lm7805",
    user_id: LOCAL_USER_ID,
    component_name: "LM7805 Regulator",
    category: "ICs",
    qty: 6,
    is_public: true,
    specs: {
      package: "TO-220",
      output: "5V",
      notes: "Bench tested, stable under light load",
    },
    created_at: "2026-11-03T09:15:00.000Z",
  },
  {
    id: "demo-12v-smps",
    user_id: LOCAL_USER_ID,
    component_name: "12V 2A SMPS Module",
    category: "Power",
    qty: 2,
    is_public: false,
    specs: {
      input: "100-240V AC",
      output: "12V DC",
      notes: "Hazard: discharge bulk capacitors before handling",
    },
    created_at: "2026-11-04T16:45:00.000Z",
  },
];

export const useInventoryStore = create<InventoryStore>((set) => ({
  items: initialItems,
  bioTradeLink: "https://facebook.com/marketplace/scavenge.circuit",

  addItem: (input) =>
    set((state) => ({
      items: [
        {
          id: createId(),
          user_id: LOCAL_USER_ID,
          component_name: input.component_name.trim(),
          category: input.category,
          qty: Math.max(1, Math.floor(input.qty)),
          is_public: input.is_public,
          specs: input.specs,
          created_at: new Date().toISOString(),
        },
        ...state.items,
      ],
    })),

  deleteItem: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),

  updateQuantity: (id, qty) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id
          ? { ...item, qty: Math.max(1, Math.floor(qty)) }
          : item,
      ),
    })),

  toggleVisibility: (id) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.id === id ? { ...item, is_public: !item.is_public } : item,
      ),
    })),

  setBioTradeLink: (value) => set({ bioTradeLink: value }),
}));

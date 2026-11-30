import { Boxes, PackageCheck, Database, Archive, ReceiptText, ListChecks, Undo2, TrendingUp, FileSpreadsheet,
  Users, ShoppingCart, Truck, Wallet, BarChart3, ClipboardList, Factory, Warehouse, Calculator, Building2, Landmark } from "lucide-react";

const map = { Boxes, PackageCheck, Database, Archive, ReceiptText, ListChecks, Undo2, TrendingUp, FileSpreadsheet,
  Users, ShoppingCart, Truck, Wallet, BarChart3, ClipboardList, Factory, Warehouse, Calculator, Building2, Landmark };

export const ICON_NAMES = Object.keys(map);
export const Icon = ({ name, ...p }) => { const C = map[name] || FileSpreadsheet; return <C {...p} />; };

import {
  Baby,
  Bandage,
  Droplets,
  Eye,
  HeartPulse,
  Leaf,
  type LucideIcon,
  Pill,
  ShieldPlus,
  Smile,
  Sparkles,
  Stethoscope,
  Syringe,
  Thermometer,
} from "lucide-react";

const rules: Array<[RegExp, LucideIcon]> = [
  [/baby|mother|mum|infant|kid|child/i, Baby],
  [/first aid|wound|plaster|bandage/i, Bandage],
  [/diabet|sugar|insulin/i, Syringe],
  [/heart|blood pressure|cardio|hypert/i, HeartPulse],
  [/cold|flu|cough|fever/i, Thermometer],
  [/vitamin|supplement|wellness|immune/i, Leaf],
  [/skin|beauty|derma|personal care/i, Sparkles],
  [/eye|vision/i, Eye],
  [/dental|oral|teeth/i, Smile],
  [/hygiene|sanit|antisep/i, Droplets],
  [/device|monitor|equipment/i, Stethoscope],
  [/sexual|family planning|contracep/i, ShieldPlus],
];

export function getCategoryIcon(name: string | undefined): LucideIcon {
  for (const [pattern, icon] of rules) {
    if (name && pattern.test(name)) return icon;
  }
  return Pill;
}

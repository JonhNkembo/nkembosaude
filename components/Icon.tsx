import {
  FaBell, FaBoxOpen, FaCalendarDays, FaCamera, FaCheck, FaCheckDouble, FaCommentMedical, FaDownload, FaExpand,
  FaFileMedical, FaFilePrescription, FaFileWaveform, FaFolderOpen, FaGoogle, FaHeartPulse, FaIdCardClip,
  FaMobileScreenButton, FaNotesMedical, FaPaperPlane, FaPen, FaPenToSquare, FaPhone, FaPills, FaPlus, FaPrint,
  FaRightFromBracket, FaRobot, FaTrash, FaTriangleExclamation, FaUsers, FaXmark,
} from "react-icons/fa6";

// Ícones incluídos no próprio código: funcionam sem internet
const icons = {
  bell: FaBell, box: FaBoxOpen, calendar: FaCalendarDays, camera: FaCamera, check: FaCheck, checkDouble: FaCheckDouble,
  chat: FaCommentMedical, download: FaDownload, expand: FaExpand, report: FaFileMedical, prescription: FaFilePrescription,
  exam: FaFileWaveform, folder: FaFolderOpen, google: FaGoogle, pulse: FaHeartPulse, card: FaIdCardClip,
  phoneApp: FaMobileScreenButton, notes: FaNotesMedical, send: FaPaperPlane, pen: FaPen, edit: FaPenToSquare,
  phone: FaPhone, pills: FaPills, plus: FaPlus, print: FaPrint, exit: FaRightFromBracket, robot: FaRobot,
  trash: FaTrash, warning: FaTriangleExclamation, users: FaUsers, close: FaXmark,
};
export type IconName = keyof typeof icons;

export default function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  const Svg = icons[name];
  return <Svg aria-hidden className={`inline-block shrink-0 ${className}`} />;
}

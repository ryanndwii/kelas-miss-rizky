import React from 'react';

export default function AvatarIcon({ type, className = "w-20 h-20" }) {
  switch (type) {
    case 'rabbit':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="48" fill="#FCE2EB" />
          {/* Telinga */}
          <ellipse cx="38" cy="27" rx="7.5" ry="22" fill="#FFFFFF" />
          <ellipse cx="38" cy="27" rx="4" ry="14" fill="#F8BBD0" />
          <ellipse cx="62" cy="27" rx="7.5" ry="22" fill="#FFFFFF" />
          <ellipse cx="62" cy="27" rx="4" ry="14" fill="#F8BBD0" />
          {/* Kepala */}
          <ellipse cx="50" cy="62" rx="32" ry="27" fill="#FFFFFF" />
          {/* Mata */}
          <circle cx="40" cy="59" r="3.2" fill="#35264E" />
          <circle cx="60" cy="59" r="3.2" fill="#35264E" />
          {/* Pipi Merona */}
          <ellipse cx="33" cy="66" rx="4.5" ry="3.5" fill="#FFAEC9" opacity="0.8" />
          <ellipse cx="67" cy="66" rx="4.5" ry="3.5" fill="#FFAEC9" opacity="0.8" />
          {/* Hidung & Senyum */}
          <ellipse cx="50" cy="64" rx="2.8" ry="2" fill="#FFAEC9" />
          <path d="M47 67 Q50 70 53 67" stroke="#35264E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'cat':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="48" fill="#DFD6FA" />
          {/* Telinga Kucing */}
          <polygon points="26,45 22,18 45,33" fill="#F8A779" />
          <polygon points="28,40 25,23 42,34" fill="#FDCBB3" />
          <polygon points="74,45 78,18 55,33" fill="#F8A779" />
          <polygon points="72,40 75,23 58,34" fill="#FDCBB3" />
          {/* Wajah */}
          <ellipse cx="50" cy="60" rx="34" ry="26" fill="#F8A779" />
          {/* Mata */}
          <ellipse cx="40" cy="55" rx="3.5" ry="4.5" fill="#35264E" />
          <ellipse cx="60" cy="55" rx="3.5" ry="4.5" fill="#35264E" />
          <circle cx="41" cy="54" r="1.2" fill="#FFFFFF" />
          <circle cx="61" cy="54" r="1.2" fill="#FFFFFF" />
          {/* Pipi */}
          <ellipse cx="32" cy="62" rx="4.5" ry="3.5" fill="#FFAEC9" opacity="0.8" />
          <ellipse cx="68" cy="62" rx="4.5" ry="3.5" fill="#FFAEC9" opacity="0.8" />
          {/* Hidung & Mulut */}
          <polygon points="50,61 47,64 53,64" fill="#E26A6A" />
          {/* Kumis */}
          <line x1="28" y1="58" x2="16" y2="56" stroke="#7A3D18" strokeWidth="2" strokeLinecap="round" />
          <line x1="28" y1="64" x2="16" y2="67" stroke="#7A3D18" strokeWidth="2" strokeLinecap="round" />
          <line x1="72" y1="58" x2="84" y2="56" stroke="#7A3D18" strokeWidth="2" strokeLinecap="round" />
          <line x1="72" y1="64" x2="84" y2="67" stroke="#7A3D18" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'bear':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="48" fill="#FCE5CE" />
          {/* Telinga Bulat */}
          <circle cx="27" cy="32" r="13" fill="#B77C57" />
          <circle cx="27" cy="32" r="7.5" fill="#E6BA9A" />
          <circle cx="73" cy="32" r="13" fill="#B77C57" />
          <circle cx="73" cy="32" r="7.5" fill="#E6BA9A" />
          {/* Wajah */}
          <circle cx="50" cy="59" r="32" fill="#B77C57" />
          {/* Moncong */}
          <ellipse cx="50" cy="66" rx="16" ry="12" fill="#E6BA9A" />
          {/* Mata */}
          <circle cx="40" cy="54" r="3.2" fill="#35264E" />
          <circle cx="60" cy="54" r="3.2" fill="#35264E" />
          <circle cx="41" cy="53" r="1" fill="#FFFFFF" />
          <circle cx="61" cy="53" r="1" fill="#FFFFFF" />
          {/* Pipi */}
          <circle cx="33" cy="61" r="4" fill="#FFAEC9" opacity="0.8" />
          <circle cx="67" cy="61" r="4" fill="#FFAEC9" opacity="0.8" />
          {/* Hidung */}
          <ellipse cx="50" cy="63" rx="5" ry="3.5" fill="#35264E" />
          <path d="M47 68 Q50 71 53 68" stroke="#35264E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'unicorn':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="48" fill="#E1DCFA" />
          {/* Tanduk Emas */}
          <polygon points="50,11 44,35 56,35" fill="#FFC936" />
          {/* Rambut Pastel */}
          <path d="M 33 28 Q 40 18 47 34" fill="#FCAFC7" />
          {/* Wajah */}
          <circle cx="50" cy="60" r="30" fill="#FFFFFF" />
          {/* Hiasan Bunga */}
          <circle cx="32" cy="46" r="4" fill="#E2A6F8" />
          <circle cx="68" cy="46" r="4" fill="#9AE3FA" />
          {/* Mata Terpejam Senyum */}
          <path d="M 36 57 Q 41 63 46 57" stroke="#35264E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M 54 57 Q 59 63 64 57" stroke="#35264E" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          {/* Pipi Pink */}
          <circle cx="32" cy="64" r="4.5" fill="#FFAEC9" opacity="0.85" />
          <circle cx="68" cy="64" r="4.5" fill="#FFAEC9" opacity="0.85" />
          {/* Senyum Kecil */}
          <path d="M48 68 Q50 70 52 68" stroke="#35264E" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'panda':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="48" fill="#D5EDFA" />
          {/* Telinga Hitam Bulat */}
          <circle cx="26" cy="30" r="13" fill="#2E2E38" />
          <circle cx="74" cy="30" r="13" fill="#2E2E38" />
          {/* Wajah Putih */}
          <circle cx="50" cy="58" r="32" fill="#FFFFFF" />
          {/* Lingkaran Hitam Mata Panda */}
          <ellipse cx="37" cy="54" rx="7.5" ry="9" fill="#2E2E38" transform="rotate(-15 37 54)" />
          <ellipse cx="63" cy="54" rx="7.5" ry="9" fill="#2E2E38" transform="rotate(15 63 54)" />
          {/* Biji Mata */}
          <circle cx="38" cy="53" r="2.8" fill="#FFFFFF" />
          <circle cx="62" cy="53" r="2.8" fill="#FFFFFF" />
          <circle cx="39" cy="53" r="1.3" fill="#2E2E38" />
          <circle cx="61" cy="53" r="1.3" fill="#2E2E38" />
          {/* Pipi */}
          <circle cx="28" cy="64" r="4" fill="#FFAEC9" opacity="0.75" />
          <circle cx="72" cy="64" r="4" fill="#FFAEC9" opacity="0.75" />
          {/* Hidung */}
          <ellipse cx="50" cy="65" rx="4.5" ry="3.2" fill="#2E2E38" />
        </svg>
      );

    case 'chick':
      return (
        <svg viewBox="0 0 100 100" className={className}>
          <circle cx="50" cy="50" r="48" fill="#FEF6C7" />
          {/* Jambul */}
          <ellipse cx="50" cy="22" rx="4.5" ry="7.5" fill="#FBC02D" />
          {/* Badan Bulat */}
          <circle cx="50" cy="58" r="32" fill="#FEE440" />
          {/* Mata */}
          <circle cx="39" cy="54" r="3.2" fill="#35264E" />
          <circle cx="61" cy="54" r="3.2" fill="#35264E" />
          <circle cx="40" cy="53" r="1.2" fill="#FFFFFF" />
          <circle cx="62" cy="53" r="1.2" fill="#FFFFFF" />
          {/* Paruh Orange */}
          <polygon points="50,58 43,65 57,65" fill="#FB8500" />
          {/* Pipi Merona */}
          <circle cx="31" cy="63" r="5" fill="#FF8A80" opacity="0.8" />
          <circle cx="69" cy="63" r="5" fill="#FF8A80" opacity="0.8" />
        </svg>
      );

    default:
      return null;
  }
}
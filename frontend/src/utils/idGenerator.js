function randomDigits(length) {
  const min = 10 ** (length - 1);
  const max = 10 ** length - 1;
  return Math.floor(min + Math.random() * (max - min + 1));
}

export function generateId(prefix) {
  switch (prefix) {
    case 'R':  // regis_id: Rxxxx (VARCHAR 5)
    case 'A':  // attendance_id: Axxxx (VARCHAR 5)
    case 'F':  // feedback_id: Fxxxx (VARCHAR 5)
      return `${prefix}${randomDigits(4)}`;
    case 'SE': // session_id: SExxxx (VARCHAR 6)
      return `${prefix}${randomDigits(4)}`;
    case 'LM': // material_id: LMxxx (VARCHAR 5)
      return `${prefix}${randomDigits(3)}`;
    default:
      return `${prefix}${randomDigits(3)}`;
  }
}

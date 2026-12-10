const {
  READING_SLOTS,
  READING_SLOT_LABELS,
  isReadingSlot,
} = require('../constants/enums');

function slotLabel(value) {
  return READING_SLOT_LABELS[value] ?? value;
}

function duplicateSlotMessage(slot) {
  const label = slotLabel(slot);
  const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
  return `You already have ${article} ${label} reading for this date.`;
}

module.exports = {
  SLOT_VALUES: READING_SLOTS,
  slotLabel,
  duplicateSlotMessage,
  isReadingSlot,
};

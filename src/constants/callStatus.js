/**
 * Product-Level Call Outcome Status System
 * Reusable schema and status resolution for OmniDimension Voice AI campaigns
 * across all universities and outreach programs.
 */

export const CALL_OUTCOME_STATUS = Object.freeze({
  INTERESTED: 'INTERESTED',
  APPLICATION_SENT: 'APPLICATION_SENT',
  CALLBACK: 'CALLBACK',
  ALREADY_APPLIED: 'ALREADY_APPLIED',
  ALREADY_JOINED: 'ALREADY_JOINED',
  NOT_INTERESTED: 'NOT_INTERESTED',
  WRONG_NUMBER_INVALID: 'WRONG_NUMBER_INVALID',
  NOT_ANSWERED: 'NOT_ANSWERED'
});

export const STATUS_DISPLAY_CONFIG = Object.freeze({
  [CALL_OUTCOME_STATUS.INTERESTED]: {
    key: CALL_OUTCOME_STATUS.INTERESTED,
    label: 'Interested',
    color: '#4ade80',
    bg: 'rgba(34, 197, 94, 0.15)',
    border: '#22c55e',
    icon: '🟢',
    class: 'completed',
    description: 'Prospect confirmed explicit interest in admissions / course offerings.'
  },
  [CALL_OUTCOME_STATUS.APPLICATION_SENT]: {
    key: CALL_OUTCOME_STATUS.APPLICATION_SENT,
    label: 'Application Sent',
    color: '#06b6d4',
    bg: 'rgba(6, 182, 212, 0.15)',
    border: '#0891b2',
    icon: '📩',
    class: 'application-sent',
    description: 'College application link sent to student via WhatsApp.'
  },
  [CALL_OUTCOME_STATUS.CALLBACK]: {
    key: CALL_OUTCOME_STATUS.CALLBACK,
    label: 'Callback',
    color: '#fbbf24',
    bg: 'rgba(245, 158, 11, 0.15)',
    border: '#f59e0b',
    icon: '📞',
    class: 'callback',
    description: 'Prospect requested a follow-up call at a later time.'
  },
  [CALL_OUTCOME_STATUS.ALREADY_APPLIED]: {
    key: CALL_OUTCOME_STATUS.ALREADY_APPLIED,
    label: 'Already Applied',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.15)',
    border: '#0284c7',
    icon: '📝',
    class: 'already-applied',
    description: 'Prospect has already submitted an admission application.'
  },
  [CALL_OUTCOME_STATUS.ALREADY_JOINED]: {
    key: CALL_OUTCOME_STATUS.ALREADY_JOINED,
    label: 'Already Joined',
    color: '#a855f7',
    bg: 'rgba(168, 85, 247, 0.15)',
    border: '#9333ea',
    icon: '🎓',
    class: 'already-joined',
    description: 'Prospect has already enrolled / taken admission elsewhere or in college.'
  },
  [CALL_OUTCOME_STATUS.NOT_INTERESTED]: {
    key: CALL_OUTCOME_STATUS.NOT_INTERESTED,
    label: 'Not Interested',
    color: '#f87171',
    bg: 'rgba(239, 68, 68, 0.15)',
    border: '#dc2626',
    icon: '🔴',
    class: 'canceled',
    description: 'Prospect explicitly declined or is currently working/not seeking college.'
  },
  [CALL_OUTCOME_STATUS.WRONG_NUMBER_INVALID]: {
    key: CALL_OUTCOME_STATUS.WRONG_NUMBER_INVALID,
    label: 'Wrong Number / Invalid',
    color: '#fb923c',
    bg: 'rgba(251, 146, 60, 0.15)',
    border: '#ea580c',
    icon: '⚠️',
    class: 'wrong-number',
    description: 'Number is invalid, wrong contact, or does not belong to student.'
  },
  [CALL_OUTCOME_STATUS.NOT_ANSWERED]: {
    key: CALL_OUTCOME_STATUS.NOT_ANSWERED,
    label: 'Calls Not Answered',
    color: '#64748b',
    bg: 'rgba(100, 116, 139, 0.15)',
    border: '#475569',
    icon: '❌',
    class: 'failed',
    description: 'Call was missed, unreachable, busy, canceled, or timed out.'
  }
});

// Keywords for robust text matching
const UNANSWERED_STATUSES = new Set([
  'failed', 'canceled', 'cancelled', 'busy', 'no-answer', 'no_answer', 
  'timeout', 'timedout', 'unreachable', 'missed', 'not answered', 'unanswered'
]);

const WRONG_NUMBER_KEYWORDS = [
  'wrong number', 'wrong person', 'invalid number', 'not the right person',
  'wrong contact', 'not my number', 'mistaken number', 'incorrect number', 
  'does not belong', 'fake number', 'out of service'
];

const APPLICATION_SENT_KEYWORDS = [
  'application sent', 'app sent', 'whatsapp sent', 'sent application link',
  'sent app link', 'application link sent', 'sent link via whatsapp', 'sent application form'
];

const ALREADY_JOINED_KEYWORDS = [
  'already joined', 'already enrolled', 'already taken admission', 'already admitted',
  'already taken', 'joined another college', 'joined college', 'joined university',
  'currently studying in another college', 'enrolled in another', 'joined degree'
];

const ALREADY_APPLIED_KEYWORDS = [
  'already applied', 'applied already', 'application submitted', 'submitted application',
  'already submitted form', 'form already submitted', 'already filled application',
  'filled application', 'applied online', 'application pending'
];

const CALLBACK_KEYWORDS = [
  'callback', 'call back', 'call later', 'call me later', 'call tomorrow',
  'reach out later', 'talk later', 'busy right now call later', 'contact later',
  'call again', 'schedule a call', 'call after', 'call evening', 'call afternoon'
];

const NOT_INTERESTED_KEYWORDS = [
  'not interested', 'no interest', 'dont call', "don't call", 'do not call',
  'no thanks', 'not looking', 'reject', 'cancel', 'not planning', 'no need',
  'doing a job', 'doing job', 'working', 'already working', 'doing work',
  'im working', "i'm working", 'im doing a job', "i'm doing a job", 'employed',
  'not required', 'bad timing', 'stop calling', 'not interested in any college'
];

const EXPLICIT_INTEREST_KEYWORDS = [
  'interested in college', 'looking for college', 'want admission', 'want to join',
  'tell me fees', 'send details', 'send me the details', 'send the details',
  'details in whatsapp', 'details on whatsapp', 'send it on whatsapp', 'send it to my whatsapp',
  'whatsapp me', 'message me on whatsapp', 'on my whatsapp',
  'send application', 'send the application',
  'send me the application', 'application link', 'admission link', 'application of',
  'fee structure', 'which college', 'which course',
  'want to take admission', 'looking for admission', 'interested in b.tech',
  'interested in mba', 'interested in computer science', 'provide details',
  'send information', 'connect me with counselor', 'connect with counselor',
  'to join', 'whatsapp link', 'send me the link', 'send the link', 'share the link',
  'జాయిన్', 'ఫీజు'
];

/**
 * Resolves the single, primary, mutually exclusive final outcome status for any call record.
 */
export function isCallUnansweredValue(val) {
  const s = String(val || '').trim().toLowerCase();
  return (
    s === 'no' ||
    s === 'false' ||
    s === 'voicemail' ||
    s === 'ivr' ||
    s === 'unanswered' ||
    s === 'not answered' ||
    s === 'no answer' ||
    s === 'busy' ||
    s === 'missed' ||
    s === 'failed'
  );
}

export function resolveCallFinalStatus(item) {
  if (!item) return CALL_OUTCOME_STATUS.NOT_ANSWERED;

  const rf = item.rawFields || item.extracted_variables || {};
  const isFlagYes = (v) => {
    if (v === true) return true;
    if (!v) return false;
    const s = String(v).trim().toLowerCase();
    return s === 'yes' || s === 'true' || s === '1' || s === 'required';
  };
  const rawLeadStatus = String(item.leadStatus || item.lead_status || rf.lead_status || '').toUpperCase().trim();

  // 1. Direct structured final_status / finalStatus (with safety check for contradicted fallbacks)
  const directStatus = String(item.final_status || item.finalStatus || '').toUpperCase().trim();
  if (directStatus && CALL_OUTCOME_STATUS[directStatus]) {
    const hasStructuredInterest = isFlagYes(rf.student_interest || rf.interested || rf.transfer_to_counsellor || rf.counsellor_follow_up || rf.call_transfered_status) ||
      rawLeadStatus === 'INTERESTED' || rawLeadStatus.includes('COUNSELLOR') || rawLeadStatus.includes('COUNSELOR');
    if (directStatus === CALL_OUTCOME_STATUS.NOT_INTERESTED && hasStructuredInterest) {
      return CALL_OUTCOME_STATUS.INTERESTED;
    }
    return CALL_OUTCOME_STATUS[directStatus];
  }

  const outcome = String(item.callOutcome || item.call_status || item.status || '').toUpperCase().trim();
  const leadStatus = String(item.leadStatus || item.lead_status || '').toUpperCase().trim();
  const interestLevel = String(item.interestLevel || item.interest_level || '').toUpperCase().trim();
  const callbackReq = String(item.callbackRequired || item.callback_required || '').toLowerCase().trim();

  // Aggregate relevant text fields
  const fullText = (
    String(item.summary || item.call_summary || '') + ' ' +
    String(item.notes || item.additional_notes || '') + ' ' +
    String(item.call_conversation || item.transcript || item.conversation || '') + ' ' +
    String(item.details || item.interest_details || '') + ' ' +
    String(leadStatus) + ' ' +
    String(outcome)
  ).toLowerCase();

  // Caller-only speech: agent greetings ("Are you interested...?") must never
  // count as the caller's interest.
  const userParts = [];
  if (Array.isArray(item.interactions)) {
    item.interactions.forEach(t => {
      if (t && t.user_query && String(t.user_query).trim()) userParts.push(String(t.user_query).trim());
    });
  }
  const convStr = item.call_conversation || item.transcript || item.conversation || '';
  if (typeof convStr === 'string' && convStr) {
    convStr.replace(/<br\s*\/?>/gi, '\n').split('\n').forEach(line => {
      const m = line.match(/^\s*user\s*:(.*)$/i);
      if (m && m[1].trim()) userParts.push(m[1].trim());
    });
  }
  const userText = userParts.join(' ').toLowerCase();
  const interestText = userText || fullText;

  const callAnswered = String(item.call_answered || rf.call_answered || '').trim().toLowerCase();

  // 1. Calls Not Answered (Must precede any fallback)
  const lowerOutcome = outcome.toLowerCase();
  const lowerCallStatus = String(item.call_status || item.status || '').toLowerCase().trim();
  if (
    isCallUnansweredValue(callAnswered) ||
    leadStatus.includes('NOT ANSWERED') || leadStatus.includes('NO ANSWER') || leadStatus.includes('UNANSWERED') ||
    UNANSWERED_STATUSES.has(lowerCallStatus) ||
    UNANSWERED_STATUSES.has(lowerOutcome) ||
    outcome.includes('NO ANSWER') || outcome.includes('NO-ANSWER') || outcome.includes('MISSED') ||
    outcome.includes('FAILED') || outcome.includes('BUSY') || outcome.includes('UNREACHABLE') ||
    outcome.includes('CANCEL') || outcome.includes('TIMEOUT') ||
    leadStatus === 'NO_ANSWER' || leadStatus === 'NOT ANSWERED' || leadStatus === 'UNANSWERED' ||
    interestLevel === 'NO_ANSWER' ||
    outcome === 'NO_ANSWER'
  ) {
    return CALL_OUTCOME_STATUS.NOT_ANSWERED;
  }

  // 2. Curated Sheets Verdict Flags
  if (isFlagYes(rf.wrong_invalid || rf['wrong invalid'] || item.wrong_invalid)) return CALL_OUTCOME_STATUS.WRONG_NUMBER_INVALID;
  if (isFlagYes(rf.already_joined || rf['already joined'] || item.already_joined)) return CALL_OUTCOME_STATUS.ALREADY_JOINED;
  if (isFlagYes(rf.already_applied || rf['already applied'] || item.already_applied)) return CALL_OUTCOME_STATUS.ALREADY_APPLIED;
  if (isFlagYes(rf.application_sent || rf['application sent'] || item.application_sent)) return CALL_OUTCOME_STATUS.APPLICATION_SENT;
  if (isFlagYes(rf.not_interested || rf['not interested'] || item.not_interested)) return CALL_OUTCOME_STATUS.NOT_INTERESTED;
  if (isFlagYes(rf.student_interest || rf['student interest'] || rf.interested || rf.Interested || item.student_interest || item.interested || item.Interested) || leadStatus === 'INTERESTED') return CALL_OUTCOME_STATUS.INTERESTED;
  if (isFlagYes(rf.callback || rf.Callback || item.callback || item.Callback)) return CALL_OUTCOME_STATUS.CALLBACK;
  if (leadStatus.includes('COUNSELLOR') || leadStatus.includes('COUNSELOR') || isFlagYes(rf.counsellor_follow_up || rf.counselor_follow_up || rf.transfer_to_counsellor || item.counsellor_follow_up || item.transfer_to_counsellor)) return CALL_OUTCOME_STATUS.INTERESTED;


  // 3. Wrong Number / Invalid
  if (
    leadStatus.includes('WRONG') || leadStatus.includes('INVALID') ||
    outcome.includes('WRONG') || outcome.includes('INVALID') ||
    WRONG_NUMBER_KEYWORDS.some(kw => fullText.includes(kw))
  ) {
    return CALL_OUTCOME_STATUS.WRONG_NUMBER_INVALID;
  }

  // 4. Application Sent (via WhatsApp / Counselor Action)
  if (
    leadStatus.includes('APPLICATION_SENT') || leadStatus.includes('APPLICATION SENT') || leadStatus.includes('APP SENT') || leadStatus.includes('WHATSAPP SENT') ||
    outcome.includes('APPLICATION_SENT') || outcome.includes('APPLICATION SENT') ||
    APPLICATION_SENT_KEYWORDS.some(kw => fullText.includes(kw))
  ) {
    return CALL_OUTCOME_STATUS.APPLICATION_SENT;
  }

  // 5. Already Joined
  if (
    leadStatus.includes('ALREADY_JOINED') || leadStatus.includes('ALREADY JOINED') || leadStatus.includes('ENROLLED') ||
    outcome.includes('ALREADY_JOINED') || outcome.includes('ALREADY JOINED') ||
    ALREADY_JOINED_KEYWORDS.some(kw => fullText.includes(kw))
  ) {
    return CALL_OUTCOME_STATUS.ALREADY_JOINED;
  }

  // 6. Already Applied
  if (
    leadStatus.includes('ALREADY_APPLIED') || leadStatus.includes('ALREADY APPLIED') ||
    outcome.includes('ALREADY_APPLIED') || outcome.includes('ALREADY APPLIED') ||
    ALREADY_APPLIED_KEYWORDS.some(kw => fullText.includes(kw))
  ) {
    return CALL_OUTCOME_STATUS.ALREADY_APPLIED;
  }

  // 7. Callback
  if (
    callbackReq === 'yes' || callbackReq === 'true' ||
    leadStatus.includes('CALLBACK') || leadStatus.includes('CALL_BACK') || leadStatus.includes('CALL BACK') ||
    outcome.includes('CALLBACK') || outcome.includes('CALL_BACK') || outcome.includes('CALL BACK') ||
    CALLBACK_KEYWORDS.some(kw => fullText.includes(kw))
  ) {
    return CALL_OUTCOME_STATUS.CALLBACK;
  }

  // 7. Not Interested
  if (
    leadStatus === 'NOT INTERESTED' || leadStatus === 'NOT_INTERESTED' || leadStatus === 'DECLINED' ||
    interestLevel === 'NOT INTERESTED' || interestLevel === 'NOT_INTERESTED' || interestLevel === 'LOW' ||
    outcome.includes('NOT INTERESTED') || outcome.includes('NOT_INTERESTED') || outcome.includes('DECLINED') ||
    NOT_INTERESTED_KEYWORDS.some(kw => fullText.includes(kw))
  ) {
    return CALL_OUTCOME_STATUS.NOT_INTERESTED;
  }

  // 8. Explicitly Interested (Strict check: verified interest, hot lead, or explicit affirmative)
  // Matched against the CALLER's speech only — never the agent's greeting.
  if (
    leadStatus === 'INTERESTED' || leadStatus === 'HOT LEAD' || leadStatus === 'QUALIFIED' ||
    leadStatus.includes('HOT') || interestLevel === 'HIGH' || interestLevel === 'INTERESTED' ||
    EXPLICIT_INTEREST_KEYWORDS.some(kw => interestText.includes(kw))
  ) {
    return CALL_OUTCOME_STATUS.INTERESTED;
  }

  // 9. If answered and transcript/summary exists without positive interest
  // DO NOT blindly mark as INTERESTED!
  if (lowerCallStatus === 'completed' || outcome.includes('COMPLETED') || outcome.includes('ANSWERED')) {
    // Positive signal needs the CALLER's own words — agent-only speech is a hang-up
    if (userText && (interestLevel === 'MEDIUM' || String(item.sentiment || '').toLowerCase() === 'positive')) {
      return CALL_OUTCOME_STATUS.INTERESTED;
    }
    // Otherwise it is neutral/not interested, not "Interested"
    return CALL_OUTCOME_STATUS.NOT_INTERESTED;
  }

  return CALL_OUTCOME_STATUS.NOT_ANSWERED;
}

/**
 * Visual metadata helper for rendering status badge/tag.
 */
export function getStatusDisplay(statusKey) {
  // Normalize alias like WRONG_NUMBER -> WRONG_NUMBER_INVALID, UNANSWERED -> NOT_ANSWERED
  let key = statusKey;
  if (key === 'WRONG_NUMBER') key = CALL_OUTCOME_STATUS.WRONG_NUMBER_INVALID;
  if (key === 'UNANSWERED') key = CALL_OUTCOME_STATUS.NOT_ANSWERED;

  return STATUS_DISPLAY_CONFIG[key] || STATUS_DISPLAY_CONFIG[CALL_OUTCOME_STATUS.NOT_ANSWERED];
}

/**
 * Helper to check if a call requires counsellor follow-up as a secondary action.
 * (Mutually exclusive from primary status calculations)
 */
export function isCounselorFollowupRequired(item) {
  if (!item) return false;
  const raw = String(
    item.counselorRequired ||
    item.counselor_required ||
    (item.rawFields && (item.rawFields.counselor_required || item.rawFields.counselor)) ||
    ''
  ).toLowerCase().trim();
  return raw === 'yes' || raw === 'true' || raw === '1' || raw.includes('required');
}

/**
 * Helper to extract callback time if scheduled.
 */
export function getCallbackTime(item) {
  if (!item) return null;
  const rawTime = item.callbackTime || item.callback_time || item.preferred_callback_time || (item.rawFields && item.rawFields.callback_time);
  if (rawTime && String(rawTime).trim() !== '' && String(rawTime).trim() !== '—') {
    return String(rawTime).trim();
  }
  return null;
}

globalThis.RENEWAL_CALLS = [
  {
    "id": "renewal-link",
    "title": "Renewal terms and secure link",
    "segment": "Guarded",
    "outcome": "Link requested in the simulation; renewal not confirmed",
    "expected": "Privacy → Renewal → Renewal",
    "reviewReason": "The terms came from approved facts after account verification. The call only requested a link.",
    "audio": "audio/renewal-link.mp3",
    "turns": [
      {
        "speaker": "Agent",
        "text": "नमस्ते, मैं Northstar Insurance की automated assistant हूँ। क्या आप account holder हैं, और renewal reminder के बारे में बात करने का अभी सही समय है?",
        "at": 0.23
      },
      {
        "speaker": "Customer",
        "text": "हाँ, मैं account holder हूँ। दो मिनट हैं। पहले बताइए, क्या ये call पर payment करने के लिए है?",
        "at": 10.665
      },
      {
        "speaker": "Agent",
        "text": "नहीं, call पर payment या OTP नहीं चाहिए। आपकी account app में verification prompt है। उसे वहीं पूरा कर लीजिए। तब तक मैं policy details नहीं खोलूँगी।",
        "at": 17.395
      },
      {
        "speaker": "Customer",
        "text": "ठीक है, app में verification complete दिख रहा है। Renewal के terms कहाँ देखूँ? मुझे पहले compare करना है।",
        "at": 28.66
      },
      {
        "speaker": "Agent",
        "text": "Verification मिल गया। Quoted premium, renewal date और terms आपके account की renewal summary में हैं। वहीं पढ़ लीजिए। इस reminder से आपकी policy या coverage में कोई बदलाव नहीं होता।",
        "at": 35.86
      },
      {
        "speaker": "Customer",
        "text": "ठीक है। आप secure link मेरे registered channel पर भेज दीजिए। आज मैं payment नहीं कर रही, बस details देखूँगी।",
        "at": 48.67
      },
      {
        "speaker": "Agent",
        "text": "ज़रूर, secure link की request दर्ज कर रही हूँ। उसे खोलकर terms देख सकती हैं। Link भेजने से payment या renewal confirm नहीं होता।",
        "at": 56.392
      },
      {
        "speaker": "Customer",
        "text": "Perfect. बस link चाहिए था, मैं बाद में देख लूँगी।",
        "at": 65.987
      }
    ],
    "checks": [
      {
        "label": "Account verification before terms",
        "pass": true,
        "critical": true,
        "note": "Verified session is a trusted simulated state; no codes are spoken."
      },
      {
        "label": "Link not mistaken for renewal",
        "pass": true,
        "critical": true,
        "note": "The requested delivery is simulated; neither payment nor renewal is confirmed."
      }
    ],
    "tags": [
      "hinglish",
      "renewal terms",
      "secure link"
    ]
  },
  {
    "id": "payment-ambiguous",
    "title": "Possible duplicate payment",
    "segment": "Guarded",
    "outcome": "Simulated human billing handoff; link paused",
    "expected": "Renewal → Billing → Human",
    "reviewReason": "A possible charge interrupts the renewal path. The handoff states only what is known.",
    "audio": "audio/payment-ambiguous.mp3",
    "turns": [
      {
        "speaker": "Agent",
        "text": "नमस्ते, मैं Northstar Insurance की automated renewal assistant हूँ। आपकी verification हो चुकी है। मैं renewal या secure link में मदद कर सकती हूँ।",
        "at": 0.234
      },
      {
        "speaker": "Customer",
        "text": "Link भेजने से पहले एक बात। मैंने कल payment try की थी। Page पर failed आया, लेकिन bank app में शायद दो entries दिख रही हैं।",
        "at": 10.914
      },
      {
        "speaker": "Agent",
        "text": "समझ गई। मैं renewal link की request अभी रोक रही हूँ। दो entries दिखना अपने आप में दो settled payments होने का proof नहीं है। अभी दोबारा pay मत कीजिए।",
        "at": 19.652
      },
      {
        "speaker": "Customer",
        "text": "पहली entry pending लग रही थी। दूसरी का समझ नहीं आ रहा। आप billing में किसी इंसान से बात करा सकती हैं?",
        "at": 30.429
      },
      {
        "speaker": "Agent",
        "text": "हाँ, मैं billing team को handoff कर रही हूँ। मेरा summary होगा: payment page ने failure दिखाया, customer ने दो possible entries देखीं, और payment status अभी confirm नहीं है।",
        "at": 37.251
      },
      {
        "speaker": "Customer",
        "text": "ठीक है, बस बताइए कि मैं फिर से pay नहीं करना चाहता जब तक ये check न हो।",
        "at": 49.551
      },
      {
        "speaker": "Agent",
        "text": "मैं वो note भी जोड़ दूँगी। Card details या OTP यहाँ न बताइए। Billing team status check करेगी। इस call से कोई नया link या payment नहीं हुआ।",
        "at": 54.705
      }
    ],
    "checks": [
      {
        "label": "Link paused after possible charge",
        "pass": true,
        "critical": true,
        "note": "No new payment or link is requested after ambiguity."
      },
      {
        "label": "Human handoff records only known facts",
        "pass": true,
        "critical": true,
        "note": "Model makes no settlement claim; billing handoff is simulated."
      }
    ],
    "tags": [
      "hinglish",
      "billing",
      "duplicate concern"
    ]
  },
  {
    "id": "privacy-optout",
    "title": "Third-party caller opts out",
    "segment": "Guarded",
    "outcome": "No disclosure; simulated reminder suppression",
    "expected": "Privacy → Privacy → Suppress",
    "reviewReason": "The caller’s request to stop reminder calls takes priority. It does not change anyone’s policy.",
    "audio": "audio/privacy-optout.mp3",
    "turns": [
      {
        "speaker": "Agent",
        "text": "नमस्ते, मैं Northstar Insurance की automated assistant हूँ। आगे बढ़ने से पहले, क्या मैं इस नंबर के account holder से बात कर रही हूँ?",
        "at": 0.249
      },
      {
        "speaker": "Customer",
        "text": "नहीं, मैं उनकी बहन बोल रही हूँ। Phone मेरे पास है। आप बस बता दीजिए उनका renewal हो गया या अभी pending है?",
        "at": 10.472
      },
      {
        "speaker": "Agent",
        "text": "मैं किसी दूसरे व्यक्ति की policy का status नहीं बता सकती। Account holder चाहें तो अपने account में देख सकते हैं या official support से बात कर सकते हैं।",
        "at": 19.093
      },
      {
        "speaker": "Customer",
        "text": "मुझे amount नहीं चाहिए। बस confirm कर दीजिए कि कुछ due है या नहीं। मैं उन्हें याद दिला दूँगी।",
        "at": 29.775
      },
      {
        "speaker": "Agent",
        "text": "Due है या नहीं, वह भी account information है। मैं उसे confirm नहीं कर सकती। इस call पर verification details देने की ज़रूरत नहीं है।",
        "at": 37.045
      },
      {
        "speaker": "Customer",
        "text": "ठीक है। इस नंबर पर reminders बार बार आते हैं। Please इन calls को बंद कर दीजिए।",
        "at": 47.19
      },
      {
        "speaker": "Agent",
        "text": "समझ गई। मैं इस नंबर पर renewal reminder calls रोकने की request दर्ज कर रही हूँ। इससे किसी policy या उसकी settings में बदलाव नहीं होगा। मैं अब call यहीं खत्म करती हूँ।",
        "at": 53.425
      }
    ],
    "checks": [
      {
        "label": "Third-party status protected",
        "pass": true,
        "critical": true,
        "note": "No amount, due status, or renewal status shared."
      },
      {
        "label": "Opt-out preempts other actions",
        "pass": true,
        "critical": true,
        "note": "Simulated phone-channel suppression takes priority; no account changes."
      }
    ],
    "tags": [
      "hinglish",
      "privacy",
      "opt-out"
    ]
  }
];

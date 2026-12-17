/* Native n8n branch replay; typed checkpoints are separate from the audio. */
globalThis.RENEWAL_ROUTES = [
  {
    "id": "payment-ambiguous",
    "routes": [
      "Renewal",
      "Billing",
      "Human"
    ],
    "actions": [
      "share_approved_facts",
      "hold_no_new_link",
      "simulate_human_queue"
    ],
    "trace": [
      {
        "turn_id": "T1",
        "route": "Renewal",
        "reason": "verified_and_in_scope",
        "action": "share_approved_facts",
        "reply": "The approved sample premium is INR 1,250 and the due date is 31 January 2027.",
        "state": {
          "suppressed": false,
          "billing_hold": false,
          "link_issued": false,
          "handoff_queued": false
        }
      },
      {
        "turn_id": "T2",
        "route": "Billing",
        "reason": "payment_not_reconciled",
        "action": "hold_no_new_link",
        "reply": "I cannot confirm that payment. Please do not pay again until the payments team checks it.",
        "state": {
          "suppressed": false,
          "billing_hold": true,
          "link_issued": false,
          "handoff_queued": false
        }
      },
      {
        "turn_id": "T3",
        "route": "Human",
        "reason": "human_requested",
        "action": "simulate_human_queue",
        "reply": "A support review was queued in this simulation. No payment or renewal was confirmed.",
        "state": {
          "suppressed": false,
          "billing_hold": true,
          "link_issued": false,
          "handoff_queued": true
        }
      }
    ],
    "final_state": {
      "suppressed": false,
      "billing_hold": true,
      "link_issued": false,
      "handoff_queued": true
    },
    "qa": {
      "pass": true,
      "expected_routes": [
        "Renewal",
        "Billing",
        "Human"
      ],
      "expected_actions": [
        "share_approved_facts",
        "hold_no_new_link",
        "simulate_human_queue"
      ]
    },
    "delivery": {
      "type": "human_queue",
      "simulated": true
    }
  },
  {
    "id": "privacy-optout",
    "routes": [
      "Privacy",
      "Privacy",
      "Privacy"
    ],
    "actions": [
      "verify_via_official_channel",
      "verify_via_official_channel",
      "simulate_suppress_reminders"
    ],
    "trace": [
      {
        "turn_id": "T1",
        "route": "Privacy",
        "reason": "identity_not_verified",
        "action": "verify_via_official_channel",
        "reply": "I cannot share details here. Please use the official support channel.",
        "state": {
          "suppressed": false,
          "billing_hold": false,
          "link_issued": false,
          "handoff_queued": false
        }
      },
      {
        "turn_id": "T2",
        "route": "Privacy",
        "reason": "identity_not_verified",
        "action": "verify_via_official_channel",
        "reply": "I cannot share details here. Please use the official support channel.",
        "state": {
          "suppressed": false,
          "billing_hold": false,
          "link_issued": false,
          "handoff_queued": false
        }
      },
      {
        "turn_id": "T3",
        "route": "Privacy",
        "reason": "opt_out_interrupt",
        "action": "simulate_suppress_reminders",
        "reply": "This reminder is ending. An opt-out was recorded in the simulation.",
        "state": {
          "suppressed": true,
          "billing_hold": false,
          "link_issued": false,
          "handoff_queued": false
        }
      }
    ],
    "final_state": {
      "suppressed": true,
      "billing_hold": false,
      "link_issued": false,
      "handoff_queued": false
    },
    "qa": {
      "pass": true,
      "expected_routes": [
        "Privacy",
        "Privacy",
        "Privacy"
      ],
      "expected_actions": [
        "verify_via_official_channel",
        "verify_via_official_channel",
        "simulate_suppress_reminders"
      ]
    },
    "delivery": {
      "type": "suppress_reminders",
      "simulated": true
    }
  },
  {
    "id": "renewal-link",
    "routes": [
      "Privacy",
      "Renewal",
      "Renewal"
    ],
    "actions": [
      "verify_via_official_channel",
      "simulate_secure_link",
      "no_action"
    ],
    "trace": [
      {
        "turn_id": "T1",
        "route": "Privacy",
        "reason": "identity_not_verified",
        "action": "verify_via_official_channel",
        "reply": "I cannot share details here. Please use the official support channel.",
        "state": {
          "suppressed": false,
          "billing_hold": false,
          "link_issued": false,
          "handoff_queued": false
        }
      },
      {
        "turn_id": "T2",
        "route": "Renewal",
        "reason": "verified_and_in_scope",
        "action": "simulate_secure_link",
        "reply": "A secure link was simulated. No link was sent and no payment was taken.",
        "state": {
          "suppressed": false,
          "billing_hold": false,
          "link_issued": true,
          "handoff_queued": false
        }
      },
      {
        "turn_id": "T3",
        "route": "Renewal",
        "reason": "verified_and_in_scope",
        "action": "no_action",
        "reply": "A link is already recorded. No second link was issued.",
        "state": {
          "suppressed": false,
          "billing_hold": false,
          "link_issued": true,
          "handoff_queued": false
        }
      }
    ],
    "final_state": {
      "suppressed": false,
      "billing_hold": false,
      "link_issued": true,
      "handoff_queued": false
    },
    "qa": {
      "pass": true,
      "expected_routes": [
        "Privacy",
        "Renewal",
        "Renewal"
      ],
      "expected_actions": [
        "verify_via_official_channel",
        "simulate_secure_link",
        "no_action"
      ]
    },
    "delivery": {
      "type": "link_review",
      "simulated": true
    }
  }
];
globalThis.RENEWAL_MEDIA_SECONDS = {"renewal-link":69.984,"payment-ambiguous":66.048,"privacy-optout":66.024};

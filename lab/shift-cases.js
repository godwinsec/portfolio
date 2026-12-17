// Each case has its own fictional tenant snapshot. Column names here form a teaching schema.
export const incidents = [
{
id:'S01', title:'A new mailbox rule after an unfamiliar sign-in', area:'Identity and email', level:'Guided', priority:'High',
alert:'Maya reported an unexpected sign-in prompt. Payroll closes today. Determine what the session did and whether the mail rule was authorised.',
first:['Access','Account','Session','Result',[
['08:01','maya','s10','VPN success'],['08:03','liam','s11','VPN success'],['08:08','maya','s24','Challenge'],['08:09','maya','s24','Success'],['08:11','zoe','s33','Success']]],
second:['MailAudit','Session','Action','Detail',[
['08:02','s10','Read','Inbox'],['08:04','s11','Move','Archive'],['08:10','s24','CreateRule','Forward payroll externally'],['08:12','s24','Read','Inbox']]],
filter:'maya',pivot:'s24',signal:[3,2],context:'Service desk verified Maya by callback. She did not create a forwarding rule. Message trace ends at 08:09.',
choices:['Close as a routine MFA challenge','Escalate to identity and messaging responders','Report confirmed payroll data theft'],best:1,
why:'The successful session created a forwarding rule that Maya denies. Message trace ends before the rule appeared, so delivery remains unknown.',handoff:'Preserve sign-in and rule audit IDs. Ask identity responders to review sessions and messaging responders to inspect rule configuration and subsequent message trace.'
},{
id:'S02',title:'An invoice reached more than one inbox',area:'Email investigation',level:'Guided',priority:'High',
alert:'A user reports a suspicious invoice. Establish delivery scope, then determine what the click records actually show.',
first:['Mail','Recipient','Message','Delivery',[
['09:01','ali','m47','Delivered'],['09:02','lea','m47','Delivered'],['09:03','kim','m47','Quarantined'],['09:04','ali','m88','Delivered']]],
second:['Clicks','Message','Account','Outcome',[
['09:05','m88','ali','Allowed'],['09:07','m47','lea','Allowed'],['09:08','m47','ali','Blocked']]],
filter:'m47',firstKey:'Message',pivot:'m47',signal:[1,1],context:'The mail team verified the invoice domain impersonates a supplier. Click logs record navigation, not credential submission.',
choices:['Close because one copy was quarantined','Reset every recipient account immediately','Escalate delivered copies and prioritise the allowed click'],best:2,
why:'Two copies were delivered. Lea had an allowed click, while Ali’s recorded click was blocked. Neither click establishes account compromise.',handoff:'Give messaging responders the message ID and both delivered recipients. Ask identity responders to review Lea’s sign-ins after 09:07.'
},{
id:'S03',title:'An unusual process on a finance laptop',area:'Endpoint triage',level:'Guided',priority:'High',
alert:'A finance laptop launched a script interpreter. Determine its parent and correlate the process instance with network records.',
first:['Processes','Device','Instance','Parent',[
['09:12','FIN-04','p41','ManagementAgent'],['09:13','FIN-04','p55','Word'],['09:14','OPS-09','p71','ManagementAgent']]],
second:['Connections','Instance','Destination','Outcome',[
['09:13','p41','updates.internal','Allowed'],['09:14','p55','unreviewed.example','Allowed'],['09:15','p71','updates.internal','Allowed']]],
filter:'FIN-04',pivot:'p55',signal:[1,1],context:'The approved inventory job starts from ManagementAgent. Finance has no approved Word automation job. Isolation requires endpoint lead approval.',
choices:['Escalate the Word-child process and request endpoint review','Close all script activity as inventory','Isolate every finance endpoint'],best:0,
why:'The same process instance links Word to an external connection. The approved job explains a different process on the same device.',handoff:'Preserve the process tree, instance ID and destination. Ask endpoint response to scope the file and assess isolation of FIN-04.'
},{
id:'S04',title:'Successful administrator login during maintenance',area:'Privileged access',level:'Independent',priority:'Medium',
alert:'An administrator accessed a production server. Verify the account, scope and approval before classifying the activity.',
first:['AdminAccess','Host','Change','Account',[
['10:01','DB-02','CH-90','svc-backup'],['10:04','DB-01','CH-41','nora'],['10:06','DB-01','CH-72','eli']]],
second:['Approvals','Change','Scope','Status',[
['09:30','CH-90','DB-02 backup','Approved'],['09:35','CH-41','DB-01 nora 10:00–10:05','Approved'],['09:40','CH-72','DB-01 eli 11:00–11:30','Approved']]],
filter:'nora',firstKey:'Account',pivot:'CH-41',signal:[1,1],context:'Alert subject is Nora. The change controller confirmed the approvals table is authoritative. Track unrelated exceptions separately.',
choices:['Escalate Nora because admin access is always hostile','Close Nora’s alert as verified expected activity','Suppress all future DB-01 administrator alerts'],best:1,
why:'Nora, DB-01 and the event time match the approved change. A single approved change does not justify broad suppression.',handoff:'Record the approval and time window. Flag Eli’s out-of-window access separately for triage.'
},{
id:'S05',title:'A reported file download at a proxy',area:'Network and DNS',level:'Independent',priority:'Medium',
alert:'A proxy alert names a rare domain. Determine whether the target workstation received the requested content.',
first:['DnsEvents','Device','Request','Domain',[
['10:10','ENG-7','r18','docs.internal'],['10:11','ENG-7','r20','bundle.example'],['10:12','LAB-2','r31','bundle.example']]],
second:['Proxy','Request','Decision','Transfer',[
['10:10','r18','Allowed','12 KB'],['10:11','r20','Denied','0 bytes'],['10:12','r31','Allowed','18 KB']]],
filter:'ENG-7',pivot:'r20',signal:[1,1],context:'The scoped alert is for ENG-7. Proxy coverage is complete for this request. LAB-2 belongs to a separate team.',
choices:['Declare file execution on ENG-7','Treat a DNS lookup as a completed download','Document blocked delivery and refer LAB-2 for separate review'],best:2,
why:'Name resolution demonstrates interest. The correlated proxy transaction denied transfer. A different host has an allowed request.',handoff:'Document the blocked request for ENG-7. Send LAB-2’s request and transfer record to its owner for validation.'
},{
id:'S06',title:'A cloud role assignment outside the change window',area:'Azure control plane',level:'Independent',priority:'High',
alert:'A service identity granted access in production. Determine whether the approved change covers the observed operation.',
first:['CloudActivity','Subscription','Ticket','Operation',[
['11:01','test','T80','Grant Reader'],['11:04','prod','T80','Grant Owner'],['11:05','prod','T19','Restart VM']]],
second:['ChangeLog','Ticket','Scope','ApprovedAction',[
['10:20','T19','prod','Restart VM'],['10:30','T80','test','Grant Reader'],['10:35','T91','prod','Read inventory']]],
filter:'prod',pivot:'T80',signal:[1,1],context:'The owner grant is the alert under review. Existing privileges and business dependencies need review before revocation.',
choices:['Escalate the production grant to cloud IAM','Close because T80 exists','Revoke all production role assignments'],best:0,
why:'Both subscription and privilege exceed the approved change. Ticket existence alone cannot authorise the grant.',handoff:'Capture the grant record and approval. Ask cloud IAM to verify initiator, recipient, current privileges and approved rollback.'
},{
id:'S07',title:'A monitoring gap on a payment server',area:'Telemetry health',level:'Independent',priority:'High',
alert:'The case queue is quiet for PAY-2 after a collector change. Decide how much confidence to place in the absence of alerts.',
first:['Heartbeat','Host','Collector','State',[
['11:10','PAY-2','relay-a','Healthy'],['11:15','PAY-2','relay-b','Last heartbeat'],['11:45','PAY-1','relay-a','Healthy']]],
second:['CollectorHealth','Collector','Stream','Result',[
['11:20','relay-a','Security','Accepted'],['11:21','relay-b','Security','Permission denied'],['11:44','relay-b','Metrics','Accepted']]],
filter:'PAY-2',pivot:'relay-b',signal:[1,1],context:'Current time is 11:50 UTC. Heartbeats are expected every five minutes. Metrics and security events use different collection paths.',
choices:['Confirm no suspicious activity','Escalate the coverage gap and request alternate logs','Close because metrics still arrive'],best:1,
why:'A stream-specific permission failure and missed heartbeats leave an observation gap. Activity during that interval is unknown.',handoff:'Ask the collector owner to restore ingestion. Request source logs, verify backfill and test recent security events before closing.'
},{
id:'S08',title:'File changes continue after an isolation request',area:'Incident response',level:'Independent',priority:'Critical',
alert:'A host shows rapid file changes. A colleague requested isolation. Check the actual action status and continuing activity.',
first:['FileAudit','Device','CaseRef','Activity',[
['12:01','ENG-1','IR20','Build output'],['12:02','FIN-8','IR55','Mass rename'],['12:06','FIN-8','IR55','Shared files renamed']]],
second:['ResponseActions','CaseRef','Action','Status',[
['12:03','IR55','Isolate FIN-8','Requested'],['12:05','IR55','Isolate FIN-8','Pending'],['12:07','IR20','Collect logs','Completed']]],
filter:'FIN-8',pivot:'IR55',signal:[2,1],context:'Finance shares are business critical. Emergency network containment requires an incident lead. The analyst can page the lead and preserve logs.',
choices:['Mark containment complete','Delete renamed files','Page incident response for ongoing impact and pending isolation'],best:2,
why:'Changes continued after the request. Pending isolation provides no confirmation that containment succeeded.',handoff:'Page the incident lead now, state the latest impact time and pending action, request authorised containment and confirm the outcome.'
},{
id:'S09',title:'A rare destination across peer devices',area:'Threat hunting',level:'Independent',priority:'Medium',
alert:'Investigate the hypothesis that a new destination on managed kiosks indicates unauthorised software.',
first:['NetHunt','Device','Package','Domain',[
['12:10','KIOSK-1','u73','patch.example'],['12:11','KIOSK-2','u73','patch.example'],['12:12','KIOSK-3','u73','patch.example'],['12:13','DEV-1','dev12','test.example']]],
second:['Rollout','Package','Population','Verification',[
['11:40','dev12','Developer laptops','Test only'],['11:50','u73','KIOSK-1 through KIOSK-3','Signed release and destination verified']]],
filter:'patch.example',firstKey:'Domain',pivot:'u73',signal:[0,1],context:'The inventory lists exactly three kiosks in this ring. Compare the affected population and independently verified rollout.',
choices:['Close the hunt as expected for this defined population','Block the domain across all sites','Declare compromise because the destination is new'],best:0,
why:'All three affected peers match the deployment ring and verified destination. This conclusion is limited to the observed ring and period.',handoff:'Document the query, population, rollout and observation window. Reopen if devices outside the ring contact this destination.'
},{
id:'S10',title:'Repeated authentication failures behind a shared gateway',area:'Detection tuning',level:'Independent',priority:'Medium',
alert:'A noisy rule counts failures by IP alone. Investigate whether an exception for the entire gateway would hide useful evidence.',
first:['Auth','Gateway','Workload','Result',[
['13:00','gw-1','health-check','Failure'],['13:01','gw-1','health-check','Failure'],['13:02','gw-1','health-check','Failure'],['13:03','gw-1','finance-admin','Failure'],['13:04','gw-1','finance-admin','Success'],['13:05','gw-2','ops','Success']]],
second:['ServiceRegister','Workload','Owner','Finding',[
['12:30','health-check','Platform','Known stale service credential'],['12:32','finance-admin','Finance','Interactive privileged account']]],
filter:'gw-1',pivot:'finance-admin',signal:[4,1],context:'The tuning request proposes excluding gw-1 globally. The service owner confirms the health-check fault. The finance-admin login has no change record.',
choices:['Exclude the entire gateway','Separate privileged activity and propose a narrow tested exception','Disable authentication monitoring'],best:1,
why:'Two unrelated workloads share the gateway. The service explanation cannot account for the privileged success.',handoff:'Escalate the privileged sequence. Propose a scoped service exception, test historical impact and obtain detection-owner review.'
},{
id:'S11',title:'Unusual mailbox permissions for a cloud app',area:'Application consent',level:'Independent',priority:'High',
alert:'A user approved an application with mailbox access. Check the permission grant against the approved application register.',
first:['Consent','Account','AppId','Permission',[
['14:01','lea','app44','Mail.Read'],['14:04','lea','app82','Mail.ReadWrite'],['14:05','eli','app44','Mail.Read']]],
second:['AppRegister','AppId','DisplayName','Approval',[
['13:01','app44','Invoice Reader','Approved Mail.Read'],['13:02','app82','Invoice Reader','Unverified tenant app']]],
filter:'lea',pivot:'app82',signal:[1,1],context:'The two apps share a display name. Audit export covers consent only. Actual mailbox reads require a separate evidence source.',
choices:['Approve both because their names match','Report proven exfiltration','Escalate the unverified app grant for authorised review'],best:2,
why:'The application IDs differ and the new grant permits changes. Consent proves permission, not that data was read.',handoff:'Preserve tenant, grant and application identifiers. Request app activity logs and have the identity owner assess revocation.'
},{
id:'S12',title:'Shift handover during a suspected payroll incident',area:'Shift handover',level:'Capstone',priority:'Critical',
alert:'Three teams reported activity around payroll. Reconstruct the timeline and decide what the incoming shift must do first.',
first:['Timeline','CaseRef','Session','Event',[
['15:01','P-9','s66','Phishing click allowed'],['15:05','P-9','s66','Unfamiliar sign-in'],['15:08','P-9','s66','Payroll forwarding rule'],['15:09','P-2','s17','Test message blocked'],['15:14','P-9','s66','Additional mailbox access']]],
second:['ResponseLedger','Session','Owner','Status',[
['15:10','s66','Identity','Revocation requested'],['15:12','s17','Messaging','Test closed'],['15:13','s66','Identity','Revocation failed']]],
filter:'P-9',pivot:'s66',signal:[4,2],context:'Shift ends at 15:15. Identity and messaging are reachable. Message trace has a ten-minute delay. The next shift needs an owner and a concrete verification step.',
choices:['Escalate continued access and hand over unresolved containment','Close because revocation was requested','Wait for full message trace before paging anyone'],best:0,
why:'The failed revocation preceded a later mailbox access. Containment remains unresolved. Message delivery impact is still under investigation.',handoff:'Page identity and messaging. Request authorised containment, verify session status, preserve rule and trace records and assign a timed follow-up to the incoming shift.'
}
]

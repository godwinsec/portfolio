// All times in this lab refer to the same fictional shift on 12 November 2026 (UTC).
export const labDay='2026-11-12'
export const shiftEnd=labDay+'T11:00:00Z'
export const cases=[
{
 id:'INC-1042',title:'Unfamiliar sign-in after repeated failures',severity:'High',source:'Microsoft Sentinel',entity:'maya@northstar.example',
 alert:'A scheduled analytics rule flagged repeated failed sign-ins to a finance account. Check whether access was eventually granted from the same source.',
 context:'The company VPN exits through 192.0.2.10. Maya confirms by phone that she has used only that VPN today. Her mailbox contains payroll documents.',
 table:'SigninLogs',fields:['TimeGenerated','UserPrincipalName','IPAddress','ResultType','AppDisplayName'],
 events:[
 ['08:02:14','maya@northstar.example','192.0.2.10','0','Office 365'],
 ['08:10:16','maya@northstar.example','203.0.113.48','50126','Office 365'],
 ['08:10:27','liam@northstar.example','192.0.2.10','0','Azure Portal'],
 ['08:10:39','maya@northstar.example','203.0.113.48','50126','Office 365'],
 ['08:10:52','maya@northstar.example','203.0.113.48','50126','Office 365'],
 ['08:11:14','zoe@northstar.example','198.51.100.12','50126','Office 365'],
 ['08:11:24','maya@northstar.example','203.0.113.48','0','Office 365'],
 ['08:12:18','liam@northstar.example','192.0.2.10','0','Office 365']
 ],
 task:'Select the event showing a successful sign-in to Maya’s account from the source of the earlier failures.',
 hint:'ResultType 50126 means invalid credentials. A value of 0 means success. Compare both the user and the IP address.',
 key:6,proof:'At 08:11:24, a success follows three failures from 203.0.113.48 for Maya. Her earlier VPN success came from a different address.',
 decisions:[
 ['Close as a password typo','The success came from a source outside Maya’s reported activity. A typo alone does not account for that conflict.'],
 ['Escalate suspected account compromise','The same source eventually gained access, and Maya does not recognize the sign-in. Escalate promptly under the identity response plan.'],
 ['Wait for another failed attempt','The login already succeeded. Another failure is unnecessary to justify escalating this possible unauthorized access.']
 ],best:1,
 next:'Preserve sign-in details and correlation IDs. Ask identity responders to check authentication methods, active sessions and subsequent mailbox activity. The sign-in alone does not prove data theft.',
 samples:[
 ['Trace the source','SigninLogs\n| where IPAddress == "203.0.113.48"\n| project TimeGenerated, UserPrincipalName, ResultType\n| sort by TimeGenerated asc','Follow the sequence from an IP address. Change the IP to 192.0.2.10 to compare the VPN activity.'],
 ['Count failed attempts','SigninLogs\n| where ResultType != "0"\n| summarize Failures = count() by UserPrincipalName, IPAddress\n| sort by Failures desc','Keep unsuccessful events, then group by both user and source. Remove the IP grouping to see totals per user.']]
},
{
 id:'INC-1051',title:'Invoice lure across multiple mailboxes',severity:'High',source:'Defender for Office 365',entity:'Northstar accounts team',
 alert:'A newly confirmed phishing campaign uses the subject “Invoice update” and the sender billing@papertrail.example. Find a recipient who still needs follow-up.',
 context:'The mail team has already removed the message from Nia’s mailbox. No action is recorded for any other recipient. A separate link alert names otto@northstar.example at 08:34 UTC. Click outcome is unknown.',
 table:'EmailEvents',fields:['Timestamp','RecipientEmailAddress','SenderFromAddress','Subject','DeliveryAction'],
 events:[
 ['08:28:00','otto@northstar.example','pay@northstar.example','Pay date','Delivered'],
 ['08:29:07','nia@northstar.example','billing@papertrail.example','Invoice update','Delivered'],
 ['08:29:15','rui@northstar.example','billing@papertrail.example','Invoice update','Blocked'],
 ['08:30:19','otto@northstar.example','billing@papertrail.example','Invoice update','Delivered'],
 ['08:30:35','lia@northstar.example','billing@papertrail.example','Invoice update','Blocked'],
 ['08:31:01','rui@northstar.example','ops@northstar.example','Invoice update','Delivered']
 ],
 task:'Select the delivery event that matches the campaign and the account in the link alert.',
 hint:'Match the sender and subject, then check DeliveryAction and the name in the separate alert.',
 key:3, proof:'Otto received the confirmed lure at 08:30:19. The separate alert refers to Otto four minutes later. Matching the message ID would help establish the link.',
 decisions:[
 ['Close because the gateway blocked some copies','Blocked copies protect only those recipients. The logs contain two deliveries and follow-up covers only one.'],
 ['Declare that Otto’s device is compromised','You have evidence of delivery and a related alert. Neither establishes execution or account takeover.'],
 ['Escalate the exposed mailbox and scope the campaign','The confirmed lure reached Otto. Ask the mail team to check current location and remove remaining copies under policy. Investigate the link alert in parallel.']
 ],best:2,
 next:'Match NetworkMessageId in the original email and click records when available. Review click disposition, identity activity and endpoint events before claiming impact.',
 samples:[
 ['Find delivered lures','EmailEvents\n| where SenderFromAddress == "billing@papertrail.example"\n| where DeliveryAction == "Delivered"\n| project Timestamp, RecipientEmailAddress, Subject','Use two filters to find exposed recipients. DeliveryAction describes initial delivery. Later removal needs separate evidence.'],
 ['Compare mail outcomes','EmailEvents\n| where Subject contains "invoice"\n| summarize Messages = count() by SenderFromAddress, DeliveryAction','Compare the results with your sender filter. A familiar subject can be shared by unrelated messages.']]
},
{
 id:'INC-1060',title:'Unexpected child process from Word',severity:'Medium',source:'Defender for Endpoint',entity:'fin-07.northstar.example',
 alert:'An endpoint rule flagged a utility starting from a document editor. Check the parent process and compare the activity with the approved finance workflow.',
 context:'Ticket CHG-842 permits the signed ledger-export.exe utility to be launched by WINWORD.EXE on fin-07 from 09:00 to 09:15 UTC. Endpoint staff independently verified the binary hash, parent, device and time for the 09:04:52 launch.',
 table:'DeviceProcessEvents',fields:['Timestamp','DeviceName','InitiatingProcessFileName','FileName','AccountName'],
 events:[
 ['09:00:01','fin-02.northstar.example','explorer.exe','winword.exe','sami'],
 ['09:00:07','fin-07.northstar.example','explorer.exe','winword.exe','ada'],
 ['09:02:34','fin-07.northstar.example','explorer.exe','calc.exe','ada'],
 ['09:03:30','fin-02.northstar.example','WINWORD.EXE','splwow64.exe','sami'],
 ['09:04:38','fin-07.northstar.example','explorer.exe','msedge.exe','ada'],
 ['09:04:52','fin-07.northstar.example','WINWORD.EXE','ledger-export.exe','ada'],
 ['09:06:00','fin-07.northstar.example','explorer.exe','notepad.exe','ada']
 ],
 task:'Select the row in which Word starts a utility on the device in the alert.',
 hint:'The initiating process is the parent. FileName is the new process. Check the full hostname.',
 key:5,proof:'On fin-07, WINWORD.EXE is the parent of ledger-export.exe at 09:04:52. The incident record also includes independent validation of the file.',
 decisions:[
 ['Document and close as expected activity','The observed behavior matches the approved change, including binary verification and device scope. Record the ticket as the reason.'],
 ['Escalate a confirmed malicious document','A Word child process warrants investigation. Here the launch is independently verified and authorized. There is no evidence of a malicious document.'],
 ['Suppress all future Word child process alerts','This would hide unrelated behavior on other devices and outside the approved window. One verified event cannot justify a global exception.']
 ],best:0,
 next:'Record the event, ticket and hash validation. If the task recurs, propose a narrowly scoped tuning change with an owner and review date.',
 samples:[
 ['Find Word child processes','DeviceProcessEvents\n| where InitiatingProcessFileName =~ "winword.exe"\n| project Timestamp, DeviceName, FileName, AccountName','Compare the two hosts. Add a DeviceName filter before project to isolate fin-07.'],
 ['Group launches by host','DeviceProcessEvents\n| summarize Launches = count() by DeviceName\n| sort by Launches desc','Count all launches per host. Add a parent-process filter before summarize to count only Word child processes.']]
},
{
 id:'INC-1073',title:'Off-hours administrator logon',severity:'Medium',source:'Defender for Endpoint',entity:'svc-ops on db-02',
 alert:'A service account appears in a remote interactive logon outside the normal maintenance window. Identify the event, then decide how to handle the exception.',
 context:'An emergency change request names db-02 but lacks approval and a source address. The on-call engineer is reachable. This team’s procedure allows five minutes for immediate verification of an isolated exception. Escalate sooner for additional suspicious activity or immediately if verification fails.',
 table:'DeviceLogonEvents',fields:['Timestamp','DeviceName','AccountName','LogonType','RemoteIP','ActionType'],
 events:[
 ['09:21:00','db-02.northstar.example','svc-ops','Network','192.0.2.7','LogonSuccess'],
 ['09:22:28','db-01.northstar.example','jan','RemoteInteractive','192.0.2.50','LogonSuccess'],
 ['09:23:02','db-02.northstar.example','jan','RemoteInteractive','192.0.2.50','LogonFailed'],
 ['09:24:16','db-02.northstar.example','svc-ops','RemoteInteractive','192.0.2.52','LogonSuccess'],
 ['09:24:51','db-01.northstar.example','svc-ops','Network','192.0.2.7','LogonSuccess'],
 ['09:25:12','db-02.northstar.example','backup','Network','192.0.2.8','LogonSuccess']
 ],
 task:'Select the successful remote interactive event for the service account on db-02.',
 hint:'Check the account, host, logon type and outcome together. A network logon can represent routine access to a shared resource.',
 key:3,proof:'At 09:24:16, svc-ops logged on interactively from 192.0.2.52. The ticket does not verify the source or authorization.',
 decisions:[
 ['Close using the open ticket','A matching host alone cannot establish authorization. The ticket is missing approval and source details.'],
 ['Keep open and verify immediately','Use the on-call contact and change system to check the source and authorization now. Set the five-minute escalation deadline and monitor for other activity.'],
 ['Wait until the next shift to review','An unverified privileged session needs prompt attention. Delaying exceeds the team’s documented limit.']
 ],best:1,
 next:'Document the callback and review nearby activity. If authorization cannot be confirmed within the limit, escalate to the incident lead. This time limit belongs only to the fictional team.',
 samples:[
 ['Inspect remote sessions','DeviceLogonEvents\n| where LogonType == "RemoteInteractive"\n| where ActionType == "LogonSuccess"\n| project Timestamp, AccountName, DeviceName, RemoteIP','Compare the accounts and their source IPs. Change LogonSuccess to LogonFailed to see rejected sessions.'],
 ['Explore one identity','DeviceLogonEvents\n| where AccountName == "svc-ops"\n| summarize Events = count() by LogonType, RemoteIP','Separate routine network activity from interactive sessions. These counts cover just the supplied extract.']]
},
{
 id:'INC-1088',title:'Repeated connections to a rare destination',severity:'Medium',source:'Defender XDR hunting',entity:'198.51.100.66',
 alert:'Hunt hypothesis: a new update client is contacting 198.51.100.66 from machines outside its approved pilot group. Identify a successful connection that supports this hypothesis.',
 context:'Only lab-01 and lab-02 are enrolled. The deployment owner confirms no other installations were approved. An unapproved client making a successful connection must be referred for endpoint investigation. Failed connections alone are tracked for review.',
 table:'DeviceNetworkEvents',fields:['Timestamp','DeviceName','RemoteIP','InitiatingProcessFileName','ActionType'],
 events:[
 ['09:46:01','lab-01.northstar.example','198.51.100.66','sync-agent.exe','ConnectionSuccess'],
 ['09:46:33','lab-02.northstar.example','198.51.100.66','sync-agent.exe','ConnectionSuccess'],
 ['09:47:08','ops-01.northstar.example','192.0.2.84','msedge.exe','ConnectionSuccess'],
 ['09:48:01','lab-01.northstar.example','198.51.100.66','sync-agent.exe','ConnectionSuccess'],
 ['09:48:54','fin-03.northstar.example','198.51.100.66','sync-agent.exe','ConnectionFailed'],
 ['09:49:42','ops-01.northstar.example','198.51.100.66','sync-agent.exe','ConnectionSuccess'],
 ['09:50:01','lab-01.northstar.example','198.51.100.66','sync-agent.exe','ConnectionSuccess'],
 ['09:51:22','lab-02.northstar.example','198.51.100.66','sync-agent.exe','ConnectionSuccess']
 ],
 task:'Select the successful sync-agent.exe connection to the rare IP from a device outside the pilot.',
 hint:'Exclude the two lab hosts. Distinguish a successful connection to the target IP from a failed connection or a different destination.',
 key:5,proof:'ops-01 reached the target at 09:49:42. fin-03 also attempted a connection, but that row records failure.',
 decisions:[
 ['Declare confirmed data theft','A connection event does not show the contents or volume of a transfer. Establish the process identity and activity first.'],
 ['Close because pilot devices use the same IP','The approved pilot explains two devices only. It does not explain why ops-01 reached the same destination.'],
 ['Refer ops-01 for investigation and expand the hunt','The deployment owner confirmed the scope. The out-of-scope success meets the referral condition. Investigate the failed attempt on fin-03 as a separate lead.']
 ],best:2,
 next:'Compare hashes, signatures and deployment history. Search a wider time range for the same destination and software. Report confirmed connections separately from attempted ones.',
 samples:[
 ['Scope successful connections','DeviceNetworkEvents\n| where RemoteIP == "198.51.100.66"\n| where ActionType == "ConnectionSuccess"\n| summarize Connections = count() by DeviceName\n| sort by Connections desc','Find connected hosts. Compare these results to the pilot roster, then remove the outcome filter to check for failed attempts.'],
 ['List clients and destinations','DeviceNetworkEvents\n| where InitiatingProcessFileName == "sync-agent.exe"\n| distinct DeviceName, RemoteIP, ActionType','Keep each combination once. A repeated connection from one host counts as a single combination if every selected value matches.']]
},
{
 id:'INC-1095',title:'Rapid file renames on a finance device',severity:'High',source:'Defender for Endpoint',entity:'fin-11.northstar.example',
 alert:'A burst of file changes affected an employee’s workstation. Determine whether the activity extends beyond that device and choose the immediate response.',
 context:'The employee reports unreadable files. The response lead confirms the same unapproved binary hash on two endpoints. The team has standing approval to isolate affected noncritical workstations during active destructive activity. No isolation has been confirmed yet.',
 table:'DeviceFileEvents',fields:['Timestamp','DeviceName','ActionType','FileName','InitiatingProcessFileName'],
 events:[
 ['10:11:02','fin-11.northstar.example','FileCreated','invoice.xlsx','excel.exe'],
 ['10:12:10','fin-11.northstar.example','FileRenamed','invoice.xlsx.locked','rpt-sync.exe'],
 ['10:12:11','fin-11.northstar.example','FileRenamed','sales.xlsx.locked','rpt-sync.exe'],
 ['10:12:12','fin-11.northstar.example','FileRenamed','ledger.csv.locked','rpt-sync.exe'],
 ['10:12:14','ops-09.northstar.example','FileRenamed','shift.csv','excel.exe'],
 ['10:12:15','fin-11.northstar.example','FileCreated','READ_ME.txt','rpt-sync.exe'],
 ['10:12:18','fin-12.northstar.example','FileRenamed','tax.pdf.locked','rpt-sync.exe'],
 ['10:12:22','ops-09.northstar.example','FileCreated','notes.txt','notepad.exe']
 ],
 task:'Select the event that extends the suspicious rename pattern beyond fin-11.',
 hint:'Look for the same initiating process and extension on a second host. A normal file rename alone is weak evidence.',
 key:6,proof:'fin-12 shows the same process and new extension at 10:12:18. Independent hash confirmation and loss of access increase the urgency.',
 decisions:[
 ['Escalate and coordinate isolation of both affected hosts','Ongoing damage justifies immediate, authorized containment of fin-11 and fin-12. Coordinate with the incident lead, preserve evidence and check action status.'],
 ['Restore the files before containing the activity','The process may affect the restored files as well. Stop ongoing harm, preserve evidence and verify clean recovery sources first.'],
 ['Close after requesting isolation of fin-11','There is a second affected host. A request does not establish successful isolation, and containment alone cannot establish recovery.']
 ],best:0,
 next:'Check containment in the Action center, investigate related devices and identities, and coordinate recovery from a validated clean backup. File extensions alone cannot establish the malware family.',
 samples:[
 ['Trace renamed files','DeviceFileEvents\n| where ActionType == "FileRenamed"\n| where FileName endswith ".locked"\n| project Timestamp, DeviceName, FileName, InitiatingProcessFileName','Find renames on affected devices. Remove the extension filter to compare unrelated file renames.'],
 ['Count changes by process','DeviceFileEvents\n| where Timestamp > ago(1h)\n| summarize Changes = count() by DeviceName, InitiatingProcessFileName\n| sort by Changes desc','Count file events in the hour before the simulated shift ends. Change 1h to 30m and consider why the results change.']]
}]
export const tables=Object.fromEntries(cases.map(c=>[c.table,c.events.map(row=>Object.fromEntries(c.fields.map((k,i)=>[k,i?row[i]:labDay+'T'+row[i]+'Z'])))]))


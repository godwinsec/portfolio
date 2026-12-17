export const learn = 'https://learn.microsoft.com/en-us/'
export const guide = learn+'credentials/certifications/resources/study-guides/sc-200'
export const domains = [
 ['Manage a security operations environment','40–45%', 'Configure data collection, access, retention, automation and detection rules across Sentinel and Defender XDR.',[0,1,2]],
 ['Respond to security incidents','35–40%','Investigate alerts, affected entities and Microsoft 365 activity. Contain threats, coordinate recovery and record decisions.',[1,3,5]],
 ['Perform threat hunting','20–25%','Select tables, write KQL, explore entity relationships and use hunting tools in Defender XDR and Sentinel.',[2,4]]
]
export const topics = [
{
 title:'Microsoft Sentinel',icon:'radar',color:'#509dff',
 desc:'Connect data sources, build analytics rules and automate incident handling.',
 goal:'Follow a sign-in from the original log to an incident that a security team can investigate.',
 lesson:[
 ['Collect the right events','Microsoft Sentinel is a security information and event management (SIEM) service. A connector brings in data. For example, the Microsoft Entra ID connector can supply SigninLogs. Check that the table has recent events before relying on a detection.'],
 ['Choose a collection method','For Windows Security events, Azure Monitor Agent (AMA) uses a data collection rule (DCR) to select events and destinations. Windows Event Forwarding can centralize events on a collector. For appliances, distinguish plain Syslog from Common Event Format (CEF). Their usual destination tables are Syslog and CommonSecurityLog, respectively.'],
 ['Turn events into alerts','A scheduled analytics rule runs a query over a lookback window. It can generate an alert when results cross a threshold. Map account and IP fields to entities so an analyst can follow them. Incident settings and correlation determine which alerts appear together. Near-real-time rules support faster checks under tighter query constraints.'],
 ['Give analysts the right access','In Azure role-based access control, a Sentinel Reader can inspect data. A Sentinel Responder can also manage incidents. A Contributor can edit detections. A workbook visualizes query results. Plan table retention around how long analysts need immediate access and how far back they need to hunt.'],
 ['Route work deliberately','An automation rule can assign an owner or tag an incident when conditions match. A playbook is an Azure Logic Apps workflow, useful for a multi-step task such as enriching an IP and creating a ticket. Check permissions and approvals before enabling changes.']
 ],
 tip:'In SigninLogs, ResultType is text. "0" means success. Other codes describe unsuccessful attempts, which can include a challenge for more authentication. Read the reason before assuming an incorrect password.',
 refs:[['Sentinel roles','azure/sentinel/roles'],['Sign-in fields','azure/azure-monitor/reference/tables/signinlogs'],['Collect CEF and Syslog','azure/sentinel/cef-syslog-ama-overview']]
},
{
 title:'Defender XDR',icon:'shield',color:'#ae8aff',
 desc:'Correlate email, identity and endpoint signals across a single incident.',
 goal:'Reconstruct what happened after an email reached an employee, using more than one source.',
 lesson:[
 ['Read the incident story','Extended detection and response (XDR) links signals across security products. An alert describes a suspicious event. An incident groups related alerts and evidence. Check the time, entities and data sources behind the grouping.'],
 ['Follow the entity','In Defender for Office 365, look for message delivery and link activity. In Defender for Endpoint, follow a device timeline and process tree. Defender for Identity gives context on identity threats, including on-premises Active Directory. Defender for Cloud Apps helps investigate activity and permissions in cloud apps.'],
 ['Separate prevention from investigation','Attack surface reduction (ASR) rules can restrict risky behavior. Audit mode helps assess impact before blocking. Device groups can scope access and remediation settings. A notification rule informs people when a condition is met. Alert tuning changes how matching alerts are handled.'],
 ['Check any automated response','Automated investigation and response (AIR) examines evidence and may recommend or carry out remediation. Review pending actions and results in the Action center. Automatic attack disruption can contain compromised assets during high-confidence attacks. Analysts still check scope, impact and recovery.'],
 ['Turn a hunt into a detection','A custom detection can evaluate a hunting query and create alerts. Keep required event identifiers in the output. For Defender for Endpoint device events, keep Timestamp, DeviceId and ReportId from the same event. Test the rule against normal behavior before enabling response actions.']
 ],
 tip:'A delivered message, a clicked link and a running file are different observations. Each requires its own evidence. Follow the timestamps and the affected identity across sources.',
 refs:[['Advanced hunting','defender-xdr/advanced-hunting-overview'],['Custom detections','defender-xdr/custom-detection-rules'],['Attack disruption','defender-xdr/automatic-attack-disruption']]
},
{
 title:'KQL',icon:'terminal',color:'#38d5c5',
 desc:'Write Kusto queries to filter, group and interpret security events.',
 goal:'Use a short pipeline to answer a specific question about events in a table.',
 lesson:[
 ['Start with the table','Kusto Query Language (KQL) works on tables. The first line names your data, and each pipe (|) passes its result to the next step. Check the schema first. Defender endpoint events usually use Timestamp, while Sentinel SigninLogs uses TimeGenerated.'],
 ['Filter rows with where','Use where to keep matching events. For example, where FileName =~ "WINWORD.EXE" ignores case. The == operator matches exact case for text. Use contains for a substring, and has to look for a whole term. A time filter such as Timestamp > ago(1h) limits the search to the last hour.'],
 ['Choose columns and sort','Use project to choose the fields you want to read. A later step cannot use a column you dropped. Use sort by Timestamp desc to see the newest first. Use take 5 after sorting to keep the five newest rows. Without an ordering step, take gives no guarantee about which rows you get.'],
 ['Count the right thing','summarize Events = count() by DeviceName returns a count for each device. It counts rows, including repeat events. distinct DeviceName returns the unique device names. For time series, real KQL also supports bin(Timestamp, 1h) to group by hour.'],
 ['Connect evidence across tables','In full KQL, join kind=inner can match rows across tables on a shared key. For email and link evidence, NetworkMessageId is often useful. Check missing IDs and many-to-many matches before interpreting counts. The practice editor handles one table at a time.']
 ],
 tip:'Try changing the name inside the quotes in the sample query. When a query returns zero rows, check the table, field name, value and time window before ruling out activity.',
 refs:[['KQL basics','kusto/query/tutorials/learn-common-operators'],['Summarize','kusto/query/summarize-operator'],['Process event fields','defender-xdr/advanced-hunting-deviceprocessevents-table']]
},
{
 title:'Alert triage',icon:'bell',color:'#f5b450',
 desc:'Assess severity, verify context and decide which alerts to escalate.',
 goal:'Choose between escalating, collecting more evidence and documenting an expected event.',
 lesson:[
 ['Prioritize by potential harm','Severity is the initial estimate of impact. Adjust the priority using asset sensitivity, privileges, evidence of success and signs of ongoing activity. A low-volume event on a payroll administrator can matter more than a large number of blocked attempts.'],
 ['Check the claim','Read the detection logic and find the underlying event. Match the account, device, source and exact time to independent records such as an approved change. A familiar IP address alone cannot prove who acted.'],
 ['Classify carefully','A true positive is a genuine threat. An expected administrative action can trigger the intended detection accurately. Defender includes an informational, expected activity classification for this. A false positive means the detection incorrectly identified the behavior or data. Labels vary across products.'],
 ['Communicate the decision','Record observations separately from your interpretation. Include timestamps with time zone, affected entities, what you checked and what remains uncertain. Assign an owner and a deadline for follow-up. Avoid broad suppression based on a single example.']
 ],
 tip:'When using Security Copilot or another AI assistant to summarize an incident, verify the claims against the underlying records. Keep the analyst responsible for the disposition.',
 refs:[['Managing incidents','defender-xdr/manage-incidents'],['Logon events','defender-xdr/advanced-hunting-devicelogonevents-table']]
},
{
 title:'Threat hunting',icon:'hunt',color:'#4bd5ea',
 desc:'Test hypotheses, explore entity relationships and uncover patterns.',
 goal:'Test an idea about suspicious connections, then decide what the available data can establish.',
 lesson:[
 ['State a testable hypothesis','Start with an observation from a threat analytics report or an incident. For example, devices outside the update group may be contacting a new destination. Define the affected population, observation window, comparison group and evidence that would weaken your suspicion.'],
 ['Find the right evidence','Defender advanced hunting provides tables such as DeviceNetworkEvents for connections and DeviceProcessEvents for process creation. Check service coverage and retention. Compare affected devices with peers and verify the program behind each connection. Rare activity is a lead.'],
 ['Look beyond the first host','A hunting graph helps trace relationships between entities. Sentinel Graph can expose links between identities, resources and devices. A blast radius analysis helps estimate what could be affected if an entity were compromised. Validate actual access using event records.'],
 ['Choose a way to repeat the work','Save useful queries and compare results over time. In Sentinel, a KQL job can analyze historical data in the data lake once or on a schedule. A summary rule writes recurring aggregates to a custom table. Preserve access to original records for investigations that need the details.'],
 ['Keep the analysis reproducible','A notebook can combine code, queries, charts and notes. A supported connection to the Sentinel Model Context Protocol (MCP) server can expose tools to a client. Review scopes, validate generated results and document data gaps before proposing a detection.']
 ],
 tip:'A completed hunt can produce useful findings even if you never open an incident. Record what was actually covered and which missing data you need next.',
 refs:[['KQL jobs and summary rules','azure/sentinel/datalake/kql-jobs-summary-rules-search-jobs'],['Network events','defender-xdr/advanced-hunting-devicenetworkevents-table'],['Graph tools','azure/sentinel/datalake/sentinel-mcp-graph-tool']]
},
{
 title:'Incident response',icon:'siren',color:'#ff788a',
 desc:'Scope an incident, plan containment and verify recovery.',
 goal:'Pick a proportionate response that limits harm and preserves useful evidence.',
 lesson:[
 ['Establish the scope','Identify affected users, endpoints, mailboxes and cloud resources. Build a timeline. Use Microsoft Entra sign-in and risk details for identities, Defender for Cloud for workload alerts and Defender for Endpoint for device activity. Record evidence that connects each affected asset.'],
 ['Know where to look','Microsoft Purview Audit helps identify who performed a recorded action and when. Purview eDiscovery searches content, such as mail, within an authorized investigation. Microsoft Graph activity logs help investigate requests to Microsoft Graph. Coverage depends on configuration, licensing and retention.'],
 ['Contain immediate harm','Follow your incident plan and authority. Isolation can restrict network access on a supported device while retaining Defender connectivity. Check critical dependencies. Preserve evidence as you contain active harm. For compromised identities, coordinate session revocation and credential recovery with identity responders.'],
 ['Investigate and remove the cause','A device investigation package collects diagnostic evidence. Live response allows an authorized analyst to interact with a supported device remotely. Check which automated actions succeeded, address the confirmed cause and hunt for other affected entities.'],
 ['Verify recovery','Restore from a validated clean source when appropriate. Confirm that the cause is addressed, monitoring is working and affected services are healthy. Get owner approval for reconnection. Record residual risks, a monitoring window and lessons for the next shift.']
 ],
 tip:'An isolation request can fail or remain pending. Record the action status separately from the request. Escalate promptly if the activity continues.',
 refs:[['Device actions','defender-endpoint/respond-machine-alerts'],['Action center','defender-xdr/m365d-action-center'],['Purview Audit','purview/audit-solutions-overview']]
}]


import { lesson, reference, rfc } from './lesson.js';

export const localDelivery = [
  lesson({
    id: 'network-paths',
    title: 'How a reading crosses a network',
    summary: 'Trace a river-level reading from the field station to the municipal collector.',
    outcome: 'Distinguish the endpoints, links, switches and routers in a delivery path.',
    minutes: 10,
    intuition: 'Northbank measures a river level of 1.42 m. A nearby instrument can read the sensor directly. The municipal office needs that same measurement across several connections.',
    figureAfter: 'From station to collector',
    lab: 'packet-path',
    labOptions: { plain: true },
    labPrompt: 'Start at the sensor and use Next step twice. Compare the next stop with the final destination. Which one changes, and where?',
    labModelNote: 'The devices already know where to send the packet. Later lessons explain how they find out.',
    conceptFigures: {
      'Share a link in time': 'shared-link',
    },
    concepts: [
      ['From station to collector', 'A **network** carries information between devices. The sensor and the municipal collector are **endpoints** for this reading, meaning they originate or consume it. A **link** is one connection over which neighbouring interfaces can communicate. An interface is the hardware or software attachment to a link. A **hop** is a forwarding step across the network. Label your diagram so readers know whether you are counting every link or only steps between routers.'],
      ['Divide the work', 'A **protocol** is a shared set of rules for the form of messages and what to do with them. A **packet** is a unit of data sent through a network. A **switch** passes data between devices in the same local network. A **router** forwards packets between networks. Equipment can perform several roles, so name the role each device plays on this path.'],
      ['Share a link in time', 'Packet switching lets several applications take turns using the same link. One reading can wait while another packet is being sent. If packets keep arriving faster than the link can send them, a device can run out of waiting space and drop some. A separate return path may carry the collector’s reply.'],
    ],
    practice: [
      ['A rain sensor and a river sensor share a link to the office. Who are the endpoints of a river reading?', 'The river sensor sends the reading and the office collector consumes it. The rain sensor may use the same connection for a different exchange.'],
      ['Why might two identical readings sent seconds apart reach the collector after different delays?', 'The link serves other packets too. One reading may arrive while the outgoing link is idle and the other may have to wait.'],
    ],
    takeaways: 'Draw the path and distinguish local forwarding from the job the endpoints are trying to accomplish.',
    check: ['Which role moves a packet from the field network to the collector network?', ['Sensor endpoint', 'Router', 'Collector endpoint'], 1, 'A router connects networks and chooses where to forward an Internet packet next.'],
    sources: [rfc(1122, '§1.1', 'Internet hosts and networks')],
  }),
  lesson({
    id: 'layering',
    title: 'Layers and encapsulation',
    summary: 'Follow a sensor reading from the app into the address and delivery information added by each layer.',
    outcome: 'Identify which header a device reads and which delivery scope it serves.',
    minutes: 11,
    prerequisites: ['network-paths'],
    figureAfter: 'Wrap the reading',
    lab: 'packet-path',
    labOptions: { initialStep: 1 },
    labPrompt: 'The packet is at the field switch. Step to the router’s outgoing side. Compare the local source and destination with the Internet endpoints.',
    conceptFigures: {
      'Compare the two maps': 'layer-maps',
      'Inspect at the right layer': 'who-opens-what',
    },
    intuition: 'Think of a letter in an envelope, inside a delivery van’s parcel. The van crew reads the parcel label, the post room reads the envelope, and only the recipient reads the letter. Network data is wrapped in the same way, and each device opens only the part it needs.',
    concepts: [
      ['Wrap the reading', 'The reading is **payload**, the carried content, for the application’s message. A lower layer can add its own **header**, control information such as an address. This wrapping is **encapsulation**. In one common Internet stack, an application message is contained in a transport unit, the transport unit in an Internet Protocol (IP) packet, and the packet in a link **frame**. Some formats include control information at the end as a trailer.'],
      ['Compare the two maps', 'The Open Systems Interconnection (OSI) reference model numbers its layers 1 through 7: physical, data link, network, transport, session, presentation and application. From the bottom, those roles cover signals, local frames, network delivery, endpoint transport, coordination of exchanges, representation and application services.\n\nThe Internet model groups the work into link, internet, transport and application. Its link category covers local transmission responsibilities, and session and presentation functions are commonly carried out by application protocols or libraries. These models describe responsibilities and their mapping is approximate.'],
      ['Inspect at the right layer', 'An Ethernet switch can forward a frame using its local destination address. An Internet router opens that frame, reads the Internet destination and prepares a new frame for its outgoing link. The collector processes transport information to reach the receiving application. Encryption and translation introduce additional boundaries as the later units show.'],
    ],
    practice: [
      ['A routed packet crosses two Ethernet links. Which addresses must be chosen anew by the router?', 'The outgoing frame needs link addresses that make sense on the second link. In ordinary forwarding without translation, the packet still names the same Internet endpoints.'],
      ['Where would you look for the units of the river-level reading?', 'Inspect the application’s format and schema. The lower layers handle the bytes without assigning a measurement unit to them.'],
    ],
    check: ['Which is the correct outer-to-inner ordering for an Ethernet transmission carrying an application reading?', ['Transport, Ethernet, Internet, application', 'Internet, application, transport, Ethernet', 'Ethernet, Internet, transport, application'], 2, 'The link frame carries the Internet packet, which carries the transport unit and its application payload.'],
    sources: [
      reference('ITU-T X.200 · Open Systems Interconnection basic model, §7', 'https://www.itu.int/rec/T-REC-X.200-199407-I/en'),
      rfc(1122, '§1.1.3', 'Internet protocol suite'),
    ],
  }),
  lesson({
    id: 'ethernet-switching',
    title: 'Ethernet and switch learning',
    summary: 'Read the local addresses on a frame and use the switch’s learned table to predict which port it chooses.',
    outcome: 'Use a source observation to update a forwarding table and then predict frame delivery.',
    minutes: 12,
    prerequisites: ['layering'],
    figureAfter: 'Learn here, forward there',
    lab: 'switch-learning',
    labPrompt: 'Before each frame, predict which ports will send a copy. Send from the sensor to the gateway, swap them and send the reply, then send the first frame again. Count the copies nobody needed.',
    conceptFigures: {
      'Read the frame': 'ethernet-frame',
      'Keep forwarding loop-free': 'switch-loop',
    },
    intuition: 'A switch is like a new receptionist who does not know where anyone sits. At first they call out every name to the whole office. Each time someone speaks up, they note the desk. Soon every message goes straight to one desk.',
    concepts: [
      ['Read the frame', 'Ethernet specifies wired physical links and a local frame format. The **media access control (MAC) address** is the link-layer identifier used by the frame. Common Ethernet addresses are 48 bits long, written as six pairs of digits such as **02:00:00:00:00:65**. The digits are **hexadecimal**, a way of counting that uses 0–9 and then a–f. The frame carries destination and source addresses, a Length/Type field, the payload (short payloads are filled up to a 46-byte minimum, called padding), and a frame check sequence (FCS) for detecting corruption. Each physical link has its own signalling arrangement.'],
      ['Learn here, forward there', 'A switch joins several local links, and each link plugs into a numbered **port**. When a frame arrives, the switch reads the source MAC address and notes which port it came in on, called the **ingress port**. That is how it learns.\n\nThen it looks up the destination. If the table already has that address on another port, the frame goes out of that port only. If the address is unknown, the switch **floods** the frame: it sends a copy out of every other port in the same **forwarding domain**, the set of ports that can exchange local frames. If the destination is on the port the frame came from, there is nothing to forward. Learned entries are removed after a quiet period.\n\nThese rules are for a **unicast** frame, which names a single destination. Technical documents often call a switch a multiport bridge.'],
      ['Keep forwarding loop-free', 'Engineers often add a spare link between switches. If both links are active, a flooded frame can travel round the loop again and again. A **spanning tree protocol** lets the switches agree to block some links so that ordinary frames see no loop. A blocked link can be opened again if another one fails.\n\nOn a modern switched Ethernet link both ends can send at once, which is called **full duplex**. Older networks shared one cable and took turns, or **half duplex**. They needed a way to detect two devices talking at once, which is a different issue from switching loops.'],
    ],
    examples: [{ title: 'Follow learning across two frames', text: 'Start with an empty table. Sensor S sends to gateway G on switch port 1. Learn S → 1 and forward to eligible ports 2 and 3. The reply from G arrives on port 2. Learn G → 2 and forward to port 1 only. The next S → G frame now goes to port 2 only.' }],
    practice: [
      ['A switch starts empty. The sensor on port 1 sends to a gateway on port 2. A display is on port 3. Which ports get a forwarded copy, assuming all ports are eligible?', 'It learns the sensor on port 1. The destination is unknown, so it forwards copies to ports 2 and 3. When the gateway replies from port 2 it learns the gateway and forwards the reply to port 1 only.'],
      ['A valid frame reaches the switch with both endpoints known on its ingress port. What should normal forwarding do?', 'It should filter the frame on the other ports. The destination lies on the ingress side.'],
    ],
    check: ['What information lets a switch learn that the gateway uses port 2?', ['A frame from the gateway received on port 2', 'A frame to the gateway received on port 2', 'An IP packet naming port 2 as a destination'], 0, 'Learning associates a source link address with the port where it was observed.'],
    sources: [
      reference('IEEE 802.3-2022 · Ethernet MAC frame, clause 3', 'https://standards.ieee.org/standard/802_3-2022.html'),
      reference('IEEE 802.1Q-2022 · Bridging, clause 8', 'https://standards.ieee.org/standard/802_1Q-2022.html'),
      reference('Linux kernel · Ethernet Bridging, introduction and STP', 'https://docs.kernel.org/networking/bridge.html'),
    ],
  }),
];

export const internetworking = [
  lesson({
    id: 'ip-addresses',
    title: 'Internet addresses and packet limits',
    summary: 'Read both versions of Internet addresses and find the field that limits how far a packet can travel.',
    outcome: 'Identify address family, local scope and the hop limit for a packet.',
    minutes: 11,
    prerequisites: ['layering'],
    conceptFigures: {
      'Write the endpoint address': 'address-anatomy',
      'Scope describes where an address applies': 'address-scope',
      'Read forwarding limits': 'hop-budget',
    },
    intuition: 'A MAC address says which device this is on the local link. It does not say where in the world that link is. An Internet address adds the missing part: its first bits name a network, and its last bits name one place inside it.',
    concepts: [
      ['Write the endpoint address', 'Internet Protocol version 4 (IPv4) addresses have 32 bits and are commonly written as four decimal octets, such as **192.0.2.77**. Each octet holds eight bits and ranges from 0 to 255. In an address with a slash, such as 192.0.2.77/26, the first 26 bits identify the network prefix. The first 24 bits are the first three octets. The last octet is 77 = 64 + 8 + 4 + 1, or **01**001101 in binary with the two fixed network bits in bold.\n\nThe remaining six bits identify an address inside the prefix. The separate network label 192.0.2.64/26 sets all six of those bits to zero.\n\nInternet Protocol version 6 (IPv6) addresses have 128 bits, written as eight 16-bit groups. Hexadecimal uses digits 0–9 and letters a–f. Four hexadecimal digits represent one 16-bit group. Leading zeros within each group can be omitted and one run of zero groups can be written as a double colon. Thus **2001:0db8:0000:0000:0000:0000:0000:0077** can be shortened to **2001:db8::77**.'],
      ['Scope describes where an address applies', 'Interfaces can have multiple addresses. An IPv6 **link-local address**, from fe80::/10, is used on its local link and is never forwarded across links by routers. If several interfaces can reach a link-local destination, the application or operating system may need an interface identifier to select the link. **Loopback** reaches the same host, such as 127.0.0.1 in IPv4 or ::1 in IPv6. The station diagrams use special-purpose documentation blocks. A dual-stack device implements both address families, with separate reachability for each.'],
      ['Read forwarding limits', 'An IPv4 packet carries source and destination addresses, a Time to Live (TTL), and a Protocol field that identifies the next protocol. Each router lowers TTL, so a packet caught in a loop eventually stops. IPv6 uses Hop Limit and Next Header. An IPv4 router reduces TTL by at least one. An IPv6 forwarding node decrements Hop Limit by exactly one. When the budget is exhausted forwarding stops.\n\nThe **maximum transmission unit (MTU)** is the largest network-layer packet supported on a link without **fragmentation**, which means splitting it into smaller pieces. An IPv4 router may split a packet when that is permitted. An IPv6 router that cannot forward an oversized packet discards it and sends a Packet Too Big message using Internet Control Message Protocol for IPv6 (ICMPv6) under the rules for ICMPv6 errors.'],
    ],
    examples: [{ title: 'Read a 16-bit group and its scope', text: 'The hexadecimal group 001a represents 1 × 16 + 10 = 26. The address fe80::1a is link-local. If the sensor sees identical link-local gateway labels on two interfaces, it selects the correct interface with the next-hop entry.' }],
    practice: [
      ['Expand 2001:db8:2::b to eight four-digit groups.', 'The first three groups are 2001, 0db8 and 0002. The last is 000b. The double colon supplies four zero groups: 2001:0db8:0002:0000:0000:0000:0000:000b.'],
      ['A sensor sends an IPv6 packet with Hop Limit 3. What value leaves the second forwarding router, assuming delivery is otherwise possible?', 'Each router decrements the Hop Limit by one. It leaves the second router with 3 − 2 = 1 and cannot pass a third forwarding router.'],
    ],
    check: ['Which address calls for a local interface choice when the host has multiple links?', ['2001:db8::77 used in a route diagram', 'fe80::77 used to reach a neighbour', '::1 used to reach the same host'], 1, 'IPv6 link-local addresses have meaning on a particular link, so the host may need a zone or interface selection.'],
    sources: [rfc(791, '§3.1', 'IPv4 header'), rfc(8200, '§§3–5', 'IPv6 header and packet size'), rfc(4291, '§§2.2–2.5', 'Address representation and types'), rfc(5737, '§3', 'IPv4 documentation blocks'), rfc(3849, '§2', 'IPv6 documentation prefix')],
  }),
  lesson({
    id: 'cidr-and-subnetting',
    title: 'Prefixes, subnetting and longest match',
    summary: 'Find the range a prefix covers and choose the matching route that fixes the most address bits.',
    outcome: 'Calculate an IPv4 range, assess subnet capacity and recognise IPv6 prefix boundaries.',
    minutes: 14,
    prerequisites: ['ip-addresses'],
    lab: 'prefix-boundaries',
    labPrompt: 'Keep 192.0.2.77 selected. Compare /26 with /27, then visit /31 and /32. Read how both the inclusive range and address-use note change.',
    labModelNote: 'The calculator shows aligned IPv4 ranges. The surrounding lesson handles IPv6 and the requirements for assigning addresses in a real network.',
    conceptFigures: {
      'A prefix fixes the leading bits': 'prefix-ruler',
      'Align the block before counting hosts': 'interior-addresses',
      'Forward by the longest matching prefix': 'longest-match',
    },
    intuition: 'Routers do not keep a list of every address. They store the shared beginning of a block, much as a phone system can route a call by its area code. The only question is how many leading bits are shared.',
    concepts: [
      ['A prefix fixes the leading bits', 'Classless Inter-Domain Routing (CIDR) writes a prefix as an address followed by a slash and a count of fixed leading bits. A conventional IPv4 subnet mask places ones over those bits and zeros over the rest. Set the unfixed bits to zero for the first address and to one for the last. The block size is $N = 2^{32-p}$, where $p$ is prefix length in bits and $N$ is the number of addresses. An IPv6 prefix uses 128 bits and the same leading-bit rule.'],
      ['Align the block before counting hosts', 'For an ordinary IPv4 subnet up through /30, the first address names the subnet and the last is the directed broadcast address, which names every IPv4 host on that subnet. Ordinary unicast assignments use the interior. A /31 can use both addresses on a point-to-point link and a /32 identifies one address. A very large CIDR aggregate describes reachability across many networks and can cover addresses with other purposes. In IPv6, /64 is the usual subnet size when hosts build their own addresses, a method covered later, and the link uses a 64-bit interface identifier. IPv6 uses multicast, delivery to members of an addressed group, for functions that need group delivery.'],
      ['Forward by the longest matching prefix', `A destination can match several installed routes. The most specific match has the greatest number of fixed leading bits. Compare three addresses or prefixes with the same first 24 bits.

| Entry | Last octet, fixed bits in bold where applicable | Match test |
| --- | --- | --- |
| Destination 192.0.2.77 | 01001101 | Look up this address |
| 192.0.2.0/24 | 00000000 | First 24 bits match, so any last octet qualifies |
| 192.0.2.64/26 | **01**000000 | First 24 bits match and destination begins with 01 in the last octet |

The /26 wins. Its six unbolded bits may vary and cover 192.0.2.64 through 192.0.2.127. The /0 route, called a **default route**, matches every destination in its address family and loses to any matching longer prefix. Two neighbouring blocks of equal size can be written as one shorter prefix only if the joined block also starts on its own boundary.`],
    ],
    examples: [{ title: 'Place 192.0.2.77 in a /26', text: 'The /26 prefix leaves 6 host bits, so the block holds $2^6 = 64$ addresses. The possible last octet boundaries are 0, 64, 128 and 192. The address falls in 192.0.2.64–192.0.2.127. On an ordinary broadcast subnet, 192.0.2.65–192.0.2.126 are the 62 interior addresses.' },
      { title: 'Allocate two IPv6 subnets inside a /48', text: 'Keep the first three 16-bit groups of 2001:db8:12::/48 fixed. Use the fourth group to distinguish the field link 2001:db8:12:1::/64 and operations link 2001:db8:12:2::/64. Later groups name interfaces within each link. These are documentation prefixes.' },
    ],
    practice: [
      ['Which route wins for 192.0.2.104, 192.0.2.64/26 via the field gateway or 192.0.2.96/27 via the lab gateway?', 'Both routes match. The /27 lab route has the longer prefix and wins.'],
      ['A packet for 192.0.2.104 is routed through the lab gateway on the sender\'s local Ethernet link. Which address is used for local link delivery?', 'Use the lab gateway\'s Ethernet address in the frame. The forwarded packet keeps 192.0.2.104 as its IP destination.'],
      ['Northbank needs 25 ordinary IPv4 interface addresses including the gateway. What is the longest conventional prefix that fits?', 'A /28 gives 16 total and 14 interior addresses. A /27 gives 32 total and 30 interior addresses, enough for 25.'],
      ['Are 2001:db8:12:4::77 and 2001:db8:12:5::77 in the same /64?', 'No. A /64 fixes the first four 16-bit groups. The fourth group is 4 in one address and 5 in the other.'],
    ],
    check: ['The installed routes are 192.0.2.0/24, 192.0.2.64/27 and 192.0.2.96/27. Which wins for 192.0.2.95?', ['192.0.2.0/24', '192.0.2.64/27', '192.0.2.96/27'], 1, 'The .64/27 ends at .95 and matches. The .96/27 starts one address later.'],
    sources: [rfc(4632, '§§3.1, 5.1', 'CIDR notation, aggregation and forwarding'), rfc(3021, '§2', '31-bit point-to-point prefixes'), rfc(4291, '§§2.3, 2.5', 'IPv6 prefixes'), rfc(4862, '§5.5.3', 'Autonomous address configuration')],
  }),
  lesson({
    id: 'routing-and-neighbours',
    title: 'Routing and next-hop resolution',
    summary: 'Decide where a packet goes next and find the address needed on that local link.',
    outcome: 'Predict which address is resolved before sending an off-link IPv4 or IPv6 packet.',
    minutes: 13,
    prerequisites: ['cidr-and-subnetting', 'ethernet-switching'],
    figureAfter: 'Select, resolve, forward',
    lab: 'packet-path',
    labPrompt: 'Find the step where the router sends towards the collector. Compare the two link pairs and read the change to the hop budget.',
    labModelNote: 'The lab starts with populated neighbour caches. Use the worked example to predict which extra traffic a cold cache would generate.',
    conceptFigures: {
      'Resolve the local address': ['arp-exchange', 'neighbour-discovery'],
      'Separate selecting a route from using it': 'routing-planes',
    },
    intuition: 'When you drive to another city, you follow one sign at a time, and each junction chooses only the next road. Packets move the same way. Each device picks the next stop and then finds the local address of that stop.',
    concepts: [
      ['Select, resolve, forward', 'The sender checks an installed forwarding table for the destination. An on-link entry selects the destination itself as next hop. An off-link route names a gateway reachable on a local link. After next-hop selection, the sender needs a local link address for that next hop. The receiving router repeats the decision and replaces the frame. Ordinary forwarding preserves the destination Internet address.'],
      ['Resolve the local address', 'On Ethernet, IPv4 uses Address Resolution Protocol (ARP). A host may broadcast a request for an IPv4 address on its link. The owner ordinarily replies directly with its media access control address, which the requester can cache.\n\nIPv6 uses **Neighbour Discovery (ND)** carried in Internet Control Message Protocol for IPv6 (ICMPv6). If the answer is not already cached, address resolution normally sends a Neighbour Solicitation to a small group whose address is made from the target’s address. This is called the solicited-node multicast group. The sender gets a Neighbour Advertisement back. ND also supports router discovery and neighbour reachability tracking. An IPv6 address on an interface alone does not mark its prefix as on-link. The host needs to be told, for example by its router or by a configured route.'],
      ['Separate selecting a route from using it', 'The **data plane** forwards each packet using installed state. The **control plane** learns or constructs route state. Routes may be connected, manually configured or learned through a routing protocol.\n\nOpen Shortest Path First (OSPF) shares link state within a routing domain. Border Gateway Protocol (BGP) exchanges reachability and attributes across autonomous systems, which are networks under a shared routing administration. Policy matters between networks. When a route changes, routers need time to agree on the new one. This is called **convergence**, and packets can be lost while it happens. A route for the outward path says little about whether a return route works.'],
    ],
    examples: [{ title: 'Find the gateway first', text: 'The sensor at 192.0.2.77/26 sends to 198.51.100.40. Its route chooses 192.0.2.65. With an empty cache the sensor asks for the local link address of 192.0.2.65. The frame uses that answer, even though the packet still names 198.51.100.40.' },
      { title: 'Repeat the decision with IPv6', text: 'The sensor has 2001:db8:12:1::77 and an on-link route for 2001:db8:12:1::/64. The collector 2001:db8:12:2::40 is off-link. The default route selects fe80::65 on the field interface. On a cold cache the sensor uses a Neighbour Solicitation for fe80::65, not for the collector. It keeps 2001:db8:12:2::40 as the packet destination.' },
    ],
    practice: [
      ['The sensor next sends to 192.0.2.82 on its connected /26. What address should it resolve?', '192.0.2.82 is in .64–.127, so the connected route selects it directly. Resolve the neighbour’s link address with ARP.'],
      ['An operator sees an outward route at the field gateway. Explain why the dashboard can still time out.', 'There may be no working return route, the next hop may be unresolved, or a downstream stage may fail. The installed route is evidence for one local decision only.'],
    ],
    check: ['Which event would you expect from an IPv6 sender resolving an on-link neighbour with an empty cache?', ['An IPv4 ARP request to all link stations', 'An IPv6 Router Solicitation to all routers', 'An IPv6 Neighbour Solicitation for that address'], 2, 'IPv6 uses ICMPv6 Neighbour Discovery on the link for address resolution.'],
    sources: [rfc(1812, '§5', 'IPv4 forwarding'), rfc(826, 'Packet Generation and Reception', 'ARP'), rfc(4861, '§§4, 5.2, 7', 'IPv6 discovery and resolution'), rfc(5942, '§4', 'IPv6 on-link determination'), rfc(2328, '§§1–2', 'Link-state routing'), rfc(4271, '§§3, 9', 'BGP and policy')],
  }),
];

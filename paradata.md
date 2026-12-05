# Paradata, Reading the Network Layer

Personal Digital Archaeology Project, HIST/CLCV 3000, Fall 2026. Wi-Fi and how people use study space in MacOdrum Library.

## Why this question

We are both computer science students, so we were already curious about networks. But the class discussions on contemporary archaeology got us thinking about it backwards. The usual question is how the network shapes the way people use the internet. What about how it shapes the way they use physical space? Do people actually go where the Wi-Fi is good?

We already study in MacOdrum, mostly on the first, third, and fourth floors, so many of our readings came from our regular study sessions. You can see that in the data, Floor 1 has the most visits (16) and Floor 5 the fewest (7).

## Who did what

We contributed equally. Between us, we kept five logs, 59 visits over 14 days from 13 October to 28 November 2026. We collected separately and combined everything at the end.

- **Nicholas Tarsia-Plouffe** collected 27 entries over 6 days, and built the website.
- **Alexander Janus** collected 32 entries over 10 days, wrote the analysis in this document and on the website, and built `wifi_archeology.py` with help from Claude.

## Building the tool

Alexander wrote the logging script, drawing on a networking class and work experience, with some help from AI to fill gaps. On each visit, it records signal strength, band, and the access point in use, runs a speed test, measures latency and packet loss, scans every network in range (saved as a "fingerprint"), and logs the location Windows reports.

The column list started as an 80-item brain dump. After a week or two of fieldwork, we cut anything that felt impossible/unreasonable to collect, didn't help answer the question, or felt too invasive. 50 items became columns, and only 34 of those were ever filled in. The things we had to observe by eye were the first to go.

Hard-to-count things like moved furniture, noise, and construction got numbered codes, for example 02;05. For seat counts, we went through the library floor plans and counted every spot meant to be sat at, per half floor. Because they come from the map, they miss chairs that were moved or brought in.

We also wanted to use Wireshark to look at the network traffic in more detail, but we dropped it. Capturing packets on a shared network means capturing other people's traffic too.

## In the field

On a visit we walked through half a floor, counted the people and noted what they were doing using our categories (alone or in a group; laptop, tablet, phone, paper or nothing). Then we sat down and took the Wi-Fi reading, the noise level, and anything unusual from the round.

We collected whenever we were at school with time to spare, between classes or around group meetings for another course. So 83% of visits started between 11:00 and 17:00, and 26 of the 59 were on a Tuesday. We also swept every floor on Saturday 28 November.

We didn't like counting people. It felt intrusive, and we think people could tell we were looking around and moving a lot, even if they didn't know why.

## What broke

The speed test failed on 9 visits. On 7 of them the package it needed wasn't installed, which was user error. The other 2 were network failures, the hotspot visit below and an Oct 21 visit on Floor 1 where 90% of pings were lost. Those visits have latency but no download or upload speeds.

On one visit, the Wi-Fi was too bad to even run a test, so we switched to a phone's hotspot. That reading measured the phone, so it had to be dropped. The Oct 21 visit with 90% packet loss and 3 dropouts is still in the data, so the library's worst moments aren't completely missing, but that one is.

We couldn't count people and test the Wi-Fi at the same moment. The reading came a few minutes after the count, from one seat, while people came and went.

On 8 visits, the scan returned only the access point in use, so those visits have no fingerprint.

Windows location had a median accuracy of ±90 m, which is too inaccurate to tell floors apart, or where on a floor we were.

## Working together

Our biggest problem was communication. We each assumed the other was collecting the same way. We weren't. Once the data was combined, you could tell who collected what from the style alone.

27 visits wrote codes with semicolons, as the code sheet says, and 21 with colons. One log recorded occupancy as fractions (0.65) and the others as percentages. One log has a median of 82% of people "using books or paper", against a median of 11% across the other four. That comes down to definitions, so paper use was left out. The median share of people on laptops ranged from 32% in one log to 76% in another (two of the logs only have 3 visits each), so laptop results only really hold within a single log.

## What happened to the data afterwards

`make_data.py` combined all five survey logs in `maps/CVS_files/` into one file, `docs/data.js`, which the website loads.

### Cleaning

- Of the 59 rows, 50 were kept. Eight had no floor recorded, so they couldn't be placed on the map, and one was taken on a phone hotspot instead of campus Wi-Fi.
- Values like "-65 dBm", "28.25 Mbps," and "3.3%" were turned into numbers. Failed speed tests ("Error") were left blank, so 2 kept readings have no speed.
- The occupancy column was typed two ways (84 and 0.65), so we ignored it and worked occupancy out as people ÷ seats on that half-floor.
- Furniture codes were written as "02:09" in some files and "01;04" in others. Both were split into lists.
- One log has about 82% of people "using paper" and the others about 11%, so we clearly counted it differently and didn't use paper counts.

### Analysis (in `docs/script.js`)

- We kept it to simple summaries, averages, and medians. That means average signal per floor and per front/back half, and median download on busy weekdays against the near-empty Saturday (Nov 28).
- People and furniture were counted per half-floor, so one count often appears in several readings. For the laptop and furniture charts, each count was used once, which left 37 people-count visits and 33 furniture visits.
- For strong against weak signals, we split visits at −67 dBm, the usual "good enough for a video call" line.
- The weather was grouped into clear, overcast, and rain. The Saturday and one reading with no weather saved were left out.
- Square z22 on Floor 4 was tested twice on Nov 3 (9:41 and 11:40), which gives a before/after with location and weather held the same.
- We ran no statistical tests. With 50 readings, some areas only have 3 or 4, so we treat the patterns as observations, not proven results.

## Ethics

We counted people who never agreed to be counted. So we only recorded numbers and activities, and took no photos. The scans also picked up phone hotspot names (43 networks that weren't the library's own), and a lot of them have first names in them, which we didn't think about while collecting. The analysis counts device types and never reports a name, and `docs/data.js`, the file the website uses, doesn't include network names, access point addresses, or GPS coordinates. The raw logs in `maps/CVS_files/` still do, so they need cleaning before the repository is made public, which GitHub Pages hosting on a free account requires.

## Use of AI

During data collection, AI only helped fill gaps in the logging script. After collection, we used Claude (Anthropic) to combine and clean the logs, run the statistics, make the figures, draft a findings report, write `wifi_archaeology.py`, and draft this paradata from my answers to a list of questions.

## Fails and wins

The biggest failure was communication. We each built our own version of the method without realising it.

The biggest win was the tool. A script built from what we learned in networking classes held up across 59 visits on all five floors, and its scans picked up far more than GPS could. They found 520 different access points, with 166 of them heard on more than one floor. It also sent us into parts of the library we'd never studied in.

## What surprised us

Honestly, we found less than we expected. Most of the people-related ideas we tested came back looking random. Signal strength didn't predict where people sat, and Wi-Fi didn't predict what they used to study.

The website does show a few signal patterns. Some floors were stronger than others, and the back half of each floor beat the front. Those are just averages from 50 readings, with only 3 or 4 in some areas, so we see them as things worth testing again rather than proven results.

We also had a feeling that the quiet floors had more laptops and less group work, and the others more talking and more people with nothing out. We didn't check that properly, and since we counted laptops differently, it could just come down to who covered which floor. If it holds up, it would mean how a space is labelled shapes its use more than the network does. The one strong Wi-Fi result ran the other way. When spaces filled up, the network slowed down. The same spot on Floor 4 went from 36 Mbps to 13 Mbps in two hours as it went from 35 people to 147.

## Connections to the course

### Counting (Weeks 2, 5 and 6)

D'Ignazio and Klein's "What gets counted, counts" (Week 2) was on our minds when we cut columns. We counted laptops and groups, never who people were or why they were there. The columns we dropped for privacy were choices about what not to count. The reading is meant as a warning about what gets left out, and here we were leaving something out on purpose. So our project can only ever say something about what was visible in the room.

Week 5 asked how counting changes what gets valued. Our categories turned studying into laptops, phones, and paper, so someone thinking over a closed notebook counted as "no study materials out". Week 6 asked about the gap between counting and what is counted, and "who are you missing?" So who did we miss? Evenings, most weekends, the floors we don't use, and the people who left because the Wi-Fi was bad, which is the same moment our own test failed.

### Maps (Week 4)

Our seat counts came from the library's floor plans, so the map decided what counted as a seat. Hacıgüzeller treats maps as performances, and we think the "quiet floor" label works in a similar way. It's a line on a plan and a sign on a wall, and people act on it.

### Networks (Week 7)

Linking visits to the access points they heard showed radios reaching more than one floor. Of the 520 access points our scans picked up, 166 were heard on more than one floor and 42 on three or more, so the building's Wi-Fi works as one structure across floors.

### Slow data (Week 8)

Huggett's "Is Less More? Slow Data and Datafication in Archaeology" is critical of the idea that more data is always better. He argues that chasing more and more of it, the big data mindset, can make you lose sight of people, quality, and what the data actually means, and can make us forget that data is something we create and shape instead of something we find.

Wireshark would've been the big data option for this project. From a computer science standpoint, it would have been easy, a huge amount of traffic, fast, with no thought behind what exactly was being collected. We could have worked out whether the people on their computers were studying or playing games. We decided against it, even though we knew it would leave us with a weaker project.

What we ended up with is a smaller set. But you could point at any line in the CSV, and we could explain how it was made and what the day was like when we collected it. And the patterns that held up didn't come from what the script grabbed automatically. They came from the slow work of walking the floor and counting people, and we felt like we earned them instead of having them handed to us.

Are we sold that less is more? We're still not sure. Our instinct is still the more the merrier. But earning the patterns instead of being handed them is, we think, the whole idea behind "Is Less More?"

## What we'd do differently

- Go in with a clear protocol for each visit.
- Agree on a shared codebook before starting (what counts as using paper, how to write codes, occupancy and area names) and check each other's first few visits.
- Count people and take the Wi-Fi reading as close together as possible.
- Test the script on every laptop before going out.
- Spread visits across more times and days.
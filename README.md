# Usenet Atlas

[Explore the directories](https://coolcode.ca/usenetatlas/) · [Data](web/data/groups.json)

<!-- coolcode:guide -->
Try the two EverQuest votes in 1999. In April, 63 yes votes beat 16 no votes but fell short of the required lead of 100. Compare the December result, then trace that name in the later lists. Missing months split the timeline into separate runs.
<!-- /coolcode:guide -->

## Reading the evidence

[Big Eight lists archived by ISC](https://ftp.isc.org/pub/usenet/news.announce.newgroups/Group_Lists/) carry directories from news.announce.newgroups. This edition covers October 2002 to December 2026. [The Big-8 Management Board](https://www.big-8.org/wiki/How_to_Use_Checkgroups_and_Control_Messages) explains their purpose. We retain only names between the directory markers. A duplicated identical copy on June 15, 2008 counts once. Unlisted months have no observation. There are no message counts, inferred creation dates or local and alt hierarchies. Search, filtering and CSV generation run locally. Links encode only public names and dates. Each row holds a name and zero-based indices into dates. A row starts absent and toggles at each index. CSV columns use 1 for listed and 0 for absent.

## The votes

[Revisit EverQuest in 1999](https://coolcode.ca/usenetatlas/#vote=1999-04-08~rec.games.computer.everquest) · [303 selected results](web/data/ballots.json) · [ISC archive](https://ftp.isc.org/pub/usenet/news.announce.newgroups/)

Each row holds the date of the result notice, group name, yes and no counts, published outcome and source filename. Append the first component of the filename, a slash and the filename to the base URL. Source files may include historical contact details. No names of voters, addresses or messages are included here. Some proposals reorganized groups or renamed them. The selected files cover computing, games and other topics with machine-readable result notices. This is an illustrative selection. Counts refer to named proposals, which can share a ballot, and do not estimate participation across Usenet.

The simulation retains the no count. For this selection, passing takes at least the greater of twice the no count or 100 more than the no count. For example, [this notice](https://ftp.isc.org/pub/usenet/news.announce.newgroups/rec/rec.games.computer.anarchy-online) gives both conditions. The importer checks those conditions against reported results. A simulation never changes the official outcome or any list.

To reproduce, cache the 157 distinct source files listed in the last column outside the repository, keeping their basenames. Run `python3 scripts/ballots.py /path/to/cache`. This accepts explicit result tables and simple result subject lines. It skips ambiguous text, collapses repeated notices with identical numbers within one week, and stops on a conflicting outcome. Review new records and changed dates before publishing. Use the list importer separately.

## Expand or customize

Add an eight-digit archive date in chronological order to config/archive.json. The minimum group count guards against truncation. Preserve earlier dates. Use a new cache to recheck originals and review changes. Set selectable dates, quick searches and page size in web/data/settings.json. Run from this checkout.

```sh
python3 scripts/import_lists.py /tmp/usenet-lists
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 tests/browser_smoke.py
```

The importer needs curl and Python 3.11+. The build is offline. Install the browser test requirements in tests/browser-requirements.txt and Playwright Chromium first. Run python3 -m http.server -d dist for local review. Commit configuration, source, data, tests and documentation together and push to main. Pages publishes after CI. Check both source dates on the published page and sync the guide and manifest with the CoolCode hub. This is a reviewed historical edition with no scheduled collection.

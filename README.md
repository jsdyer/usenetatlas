# Usenet Atlas

[Explore the directories](https://coolcode.ca/usenetatlas/) · [Data](web/data/groups.json)

<!-- coolcode:guide -->
Try the Quake branch. Compare April 15 with May 15, 2011 and choose First only to find the editing, playing and Quake-C groups. Open a group for its observed runs. The 2014–21 gap breaks a run even if the name appears on both sides.
<!-- /coolcode:guide -->

## Reading the evidence

[Big Eight lists archived by ISC](https://ftp.isc.org/pub/usenet/news.announce.newgroups/Group_Lists/) carry directories from news.announce.newgroups. This edition covers October 2002 to December 2026. [The Big-8 Management Board](https://www.big-8.org/wiki/How_to_Use_Checkgroups_and_Control_Messages) explains their purpose. We retain only names between the directory markers. A duplicated identical copy on June 15, 2008 counts once. Unlisted months have no observation. There are no message counts, inferred creation dates or local and alt hierarchies. Search, filtering and CSV generation run locally. Links encode only public names and dates. Each row holds a name and zero-based indices into dates. A row starts absent and toggles at each index. CSV columns use 1 for listed and 0 for absent.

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

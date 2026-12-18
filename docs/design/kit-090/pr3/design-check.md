Run on 18 December 2026 at the top of the stack after the decisions of that day (one H1 on the scope pages, approved menu words), against a local static server of the `BUILD_OG=1` build. Pages, in order: shire districts, county councils, London boroughs, shire districts in the North West, shire districts either side of Burnley, the Burnley council page, the home page. The three failures are the accepted overrides: the shire districts height and the social image 404 on the two new pages, whose images exist only on the live domain after a deploy.

## Design check

Contact sheet: `(outside the repository) 20261218T154643Z_hzcg_0ni/contact_sheet.jpg`

Desktop height cap: 12000 px. Lab observation: 4 s after load.
Each capture uses a fresh Chromium context with no network or CPU throttling.
LCP and CLS describe this lab observation only, not field performance.

### Page 1

* PASS Page loads: 390 light, 390 dark, 1440 light, 1440 dark: HTTP 200.
* PASS Phone header: 390 light, 390 dark: 56 px; limit below 72 px.
* PASS Link colours: 390 light, 390 dark, 1440 light, 1440 dark: 0 links use rgb(0, 0, 238).
* PASS Figure sources: 390 light, 390 dark: 4 marked figures (0 inside 6 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption; 1440 light, 1440 dark: 4 marked figures (0 inside 5 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption.
* PASS Social image: 390 light, 390 dark, 1440 light, 1440 dark: decoded width 1200 px; minimum 1200 px.
* PASS SVG favicon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked SVG favicons verified.
* PASS Apple touch icon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked PNG icons verified at 180 by 180 px.
* PASS Phone overflow: 390 light, 390 dark: document 390 px; viewport 390 px.
* FAIL Desktop height: 1440 light, 1440 dark: 13532 px; limit below 12000 px.
* PASS Lab LCP: 390 light: 0.100 s; limit below 2.5 s; 390 dark: 0.056 s; limit below 2.5 s; 1440 light: 0.060 s; limit below 2.5 s; 1440 dark: 0.088 s; limit below 2.5 s.
* PASS Lab CLS: 390 light, 390 dark, 1440 light, 1440 dark: 0.0000; limit below 0.1.
* PASS Visible text: 390 light, 390 dark, 1440 light, 1440 dark: dash check 0 findings; Unicode dashes 0; spaced hyphens 0; exempt dashes 0.
* PASS Page heading: 390 light, 390 dark, 1440 light, 1440 dark: 1 visible H1 elements; descriptive.

### Page 2

* PASS Page loads: 390 light, 390 dark, 1440 light, 1440 dark: HTTP 200.
* PASS Phone header: 390 light, 390 dark: 56 px; limit below 72 px.
* PASS Link colours: 390 light, 390 dark, 1440 light, 1440 dark: 0 links use rgb(0, 0, 238).
* PASS Figure sources: 390 light, 390 dark: 3 marked figures (0 inside 6 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption; 1440 light, 1440 dark: 3 marked figures (0 inside 5 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption.
* PASS Social image: 390 light, 390 dark, 1440 light, 1440 dark: decoded width 1200 px; minimum 1200 px.
* PASS SVG favicon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked SVG favicons verified.
* PASS Apple touch icon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked PNG icons verified at 180 by 180 px.
* PASS Phone overflow: 390 light, 390 dark: document 390 px; viewport 390 px.
* PASS Desktop height: 1440 light, 1440 dark: 4730 px; limit below 12000 px.
* PASS Lab LCP: 390 light, 1440 dark: 0.044 s; limit below 2.5 s; 390 dark: 0.040 s; limit below 2.5 s; 1440 light: 0.048 s; limit below 2.5 s.
* PASS Lab CLS: 390 light, 390 dark, 1440 light, 1440 dark: 0.0000; limit below 0.1.
* PASS Visible text: 390 light, 390 dark, 1440 light, 1440 dark: dash check 0 findings; Unicode dashes 0; spaced hyphens 0; exempt dashes 0.
* PASS Page heading: 390 light, 390 dark, 1440 light, 1440 dark: 1 visible H1 elements; descriptive.

### Page 3

* PASS Page loads: 390 light, 390 dark, 1440 light, 1440 dark: HTTP 200.
* PASS Phone header: 390 light, 390 dark: 56 px; limit below 72 px.
* PASS Link colours: 390 light, 390 dark, 1440 light, 1440 dark: 0 links use rgb(0, 0, 238).
* PASS Figure sources: 390 light, 390 dark: 4 marked figures (0 inside 6 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption; 1440 light, 1440 dark: 4 marked figures (0 inside 5 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption.
* PASS Social image: 390 light, 390 dark, 1440 light, 1440 dark: decoded width 1200 px; minimum 1200 px.
* PASS SVG favicon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked SVG favicons verified.
* PASS Apple touch icon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked PNG icons verified at 180 by 180 px.
* PASS Phone overflow: 390 light, 390 dark: document 390 px; viewport 390 px.
* PASS Desktop height: 1440 light, 1440 dark: 5572 px; limit below 12000 px.
* PASS Lab LCP: 390 light: 0.040 s; limit below 2.5 s; 390 dark: 0.044 s; limit below 2.5 s; 1440 light: 0.080 s; limit below 2.5 s; 1440 dark: 0.060 s; limit below 2.5 s.
* PASS Lab CLS: 390 light, 390 dark, 1440 light, 1440 dark: 0.0000; limit below 0.1.
* PASS Visible text: 390 light, 390 dark, 1440 light, 1440 dark: dash check 0 findings; Unicode dashes 0; spaced hyphens 0; exempt dashes 0.
* PASS Page heading: 390 light, 390 dark, 1440 light, 1440 dark: 1 visible H1 elements; descriptive.

### Page 4

* PASS Page loads: 390 light, 390 dark, 1440 light, 1440 dark: HTTP 200.
* PASS Phone header: 390 light, 390 dark: 56 px; limit below 72 px.
* PASS Link colours: 390 light, 390 dark, 1440 light, 1440 dark: 0 links use rgb(0, 0, 238).
* PASS Figure sources: 390 light, 390 dark: 0 marked figures (0 inside 6 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption; 1440 light, 1440 dark: 0 marked figures (0 inside 5 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption.
* FAIL Social image: 390 light, 390 dark, 1440 light, 1440 dark: asset HTTP 404.
* PASS SVG favicon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked SVG favicons verified.
* PASS Apple touch icon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked PNG icons verified at 180 by 180 px.
* PASS Phone overflow: 390 light, 390 dark: document 390 px; viewport 390 px.
* PASS Desktop height: 1440 light, 1440 dark: 2821 px; limit below 12000 px.
* PASS Lab LCP: 390 light: 0.032 s; limit below 2.5 s; 390 dark: 0.048 s; limit below 2.5 s; 1440 light, 1440 dark: 0.036 s; limit below 2.5 s.
* PASS Lab CLS: 390 light, 390 dark, 1440 light, 1440 dark: 0.0000; limit below 0.1.
* PASS Visible text: 390 light, 390 dark, 1440 light, 1440 dark: dash check 0 findings; Unicode dashes 0; spaced hyphens 0; exempt dashes 0.
* PASS Page heading: 390 light, 390 dark, 1440 light, 1440 dark: 1 visible H1 elements; descriptive.

### Page 5

* PASS Page loads: 390 light, 390 dark, 1440 light, 1440 dark: HTTP 200.
* PASS Phone header: 390 light, 390 dark: 56 px; limit below 72 px.
* PASS Link colours: 390 light, 390 dark, 1440 light, 1440 dark: 0 links use rgb(0, 0, 238).
* PASS Figure sources: 390 light, 390 dark: 0 marked figures (0 inside 6 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption; 1440 light, 1440 dark: 0 marked figures (0 inside 5 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption.
* FAIL Social image: 390 light, 390 dark, 1440 light, 1440 dark: asset HTTP 404.
* PASS SVG favicon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked SVG favicons verified.
* PASS Apple touch icon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked PNG icons verified at 180 by 180 px.
* PASS Phone overflow: 390 light, 390 dark: document 390 px; viewport 390 px.
* PASS Desktop height: 1440 light, 1440 dark: 2744 px; limit below 12000 px.
* PASS Lab LCP: 390 light, 1440 light: 0.052 s; limit below 2.5 s; 390 dark: 0.040 s; limit below 2.5 s; 1440 dark: 0.056 s; limit below 2.5 s.
* PASS Lab CLS: 390 light, 390 dark, 1440 light, 1440 dark: 0.0000; limit below 0.1.
* PASS Visible text: 390 light, 390 dark, 1440 light, 1440 dark: dash check 0 findings; Unicode dashes 0; spaced hyphens 0; exempt dashes 0.
* PASS Page heading: 390 light, 390 dark, 1440 light, 1440 dark: 1 visible H1 elements; descriptive.

### Page 6

* PASS Page loads: 390 light, 390 dark, 1440 light, 1440 dark: HTTP 200.
* PASS Phone header: 390 light, 390 dark: 56 px; limit below 72 px.
* PASS Link colours: 390 light, 390 dark, 1440 light, 1440 dark: 0 links use rgb(0, 0, 238).
* PASS Figure sources: 390 light, 390 dark, 1440 light, 1440 dark: 100 marked figures (42 inside 15 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption.
* PASS Social image: 390 light, 390 dark, 1440 light, 1440 dark: decoded width 1200 px; minimum 1200 px.
* PASS SVG favicon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked SVG favicons verified.
* PASS Apple touch icon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked PNG icons verified at 180 by 180 px.
* PASS Phone overflow: 390 light, 390 dark: document 390 px; viewport 390 px.
* PASS Desktop height: 1440 light, 1440 dark: 11384 px; limit below 12000 px.
* PASS Lab LCP: 390 light: 0.044 s; limit below 2.5 s; 390 dark: 0.040 s; limit below 2.5 s; 1440 light: 0.060 s; limit below 2.5 s; 1440 dark: 0.052 s; limit below 2.5 s.
* PASS Lab CLS: 390 light, 390 dark, 1440 light, 1440 dark: 0.0000; limit below 0.1.
* PASS Visible text: 390 light, 390 dark, 1440 light, 1440 dark: dash check 0 findings; Unicode dashes 0; spaced hyphens 0; exempt dashes 0.
* PASS Page heading: 390 light, 390 dark, 1440 light, 1440 dark: 1 visible H1 elements; descriptive.

### Page 7

* PASS Page loads: 390 light, 390 dark, 1440 light, 1440 dark: HTTP 200.
* PASS Phone header: 390 light, 390 dark: 56 px; limit below 72 px.
* PASS Link colours: 390 light, 390 dark, 1440 light, 1440 dark: 0 links use rgb(0, 0, 238).
* PASS Figure sources: 390 light, 390 dark, 1440 light, 1440 dark: 2 marked figures (0 inside 7 closed drawers, checked open); 0 without a local source; 0 facts without a visible caption.
* PASS Social image: 390 light, 390 dark, 1440 light, 1440 dark: decoded width 1200 px; minimum 1200 px.
* PASS SVG favicon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked SVG favicons verified.
* PASS Apple touch icon: 390 light, 390 dark, 1440 light, 1440 dark: 1 linked PNG icons verified at 180 by 180 px.
* PASS Phone overflow: 390 light, 390 dark: document 390 px; viewport 390 px.
* PASS Desktop height: 1440 light, 1440 dark: 3979 px; limit below 12000 px.
* PASS Lab LCP: 390 light: 0.052 s; limit below 2.5 s; 390 dark: 0.040 s; limit below 2.5 s; 1440 light: 0.044 s; limit below 2.5 s; 1440 dark: 0.064 s; limit below 2.5 s.
* PASS Lab CLS: 390 light, 390 dark, 1440 light, 1440 dark: 0.0000; limit below 0.1.
* PASS Visible text: 390 light, 390 dark, 1440 light, 1440 dark: dash check 0 findings; Unicode dashes 0; spaced hyphens 0; exempt dashes 0.
* PASS Page heading: 390 light, 390 dark, 1440 light, 1440 dark: 1 visible H1 elements; descriptive.

Result: FAIL. 3 failed checks across 7 pages.


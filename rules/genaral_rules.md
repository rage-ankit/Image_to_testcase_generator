## Basic Input Elements
1. Button
Verify button is visible with correct label
Verify button is enabled/disabled based on conditions
Verify button click triggers correct action
Verify button works with keyboard (Enter/Space)
Verify button does not trigger multiple actions on double click
Verify disabled button does not perform any action
2. Textbox / Input field
Verify textbox is visible with placeholder text
Verify user can type text into textbox
Verify copy-paste works in textbox
Verify textbox accepts valid input (e.g., email, phone)
Verify textbox rejects invalid input (wrong format)
Verify empty textbox shows required field error
Verify textbox restricts input beyond max length
Verify textbox handles special characters and multilingual input
Verify textbox is protected against SQL injection and XSS
3. Password field
Verify password field masks input characters
Verify password can be shown/hidden with toggle
Verify password field accepts valid input (min/max length)
Verify invalid passwords are rejected (short, missing special chars, etc.)
Verify copy-paste is restricted if required
Verify password field clears after form reset
4. Search box
Verify search box is visible with placeholder text
Verify user can enter text in search box
Verify pressing Enter triggers search
Verify search suggestions appear as user types
Verify valid search returns results
Verify invalid search returns "No results" message
Verify search handles special characters and long text
5. Text area (multiline input)
Verify text area is visible and resizable (if allowed)
Verify user can enter multiple lines of text
Verify text area accepts valid input
Verify long text wraps correctly
Verify text area rejects invalid/unsupported input (if applicable)
Verify text area clears when form is reset
6. Checkbox
Verify checkbox is visible with correct label
Verify checkbox can be checked/un-checked
Verify required checkbox must be checked before form submission
Verify multiple checkboxes in group work independently
Verify pre-checked checkbox loads correctly
7. Radio button
Verify radio buttons are visible with labels
Verify only one option can be selected at a time
Verify required radio button must be selected before form submission
Verify default selection (if any) is correct
8. Dropdown (select)
Verify dropdown is visible with default option
Verify clicking opens dropdown list
Verify user can select an option
Verify correct option is displayed after selection
Verify invalid/unavailable options cannot be selected
Verify dropdown handles long list with scrolling
Verify search inside dropdown works (if applicable)
9. Toggle / Switch
Verify toggle is visible with label
Verify toggle can be switched ON/OFF
Verify default state is correct (ON/OFF)
Verify functionality changes when toggled
Verify disabled toggle cannot be changed
## Navigation Elements
10. Header / Navbar
Verify header is visible on all relevant pages
Verify header aligns correctly in desktop & mobile view
Verify clicking header links navigates correctly
Verify header is consistent across pages
11. Footer
Verify footer is visible on all pages
Verify footer contains correct links & information
Verify footer links navigate correctly
Verify footer is consistent across pages
12. Sidebar / Drawer
Verify sidebar is visible or accessible via menu button
Verify sidebar expands/collapses correctly
Verify sidebar links navigate correctly
Verify sidebar state persists across pages
13. Tabs
Verify tabs are visible with correct labels
Verify only one tab content is visible at a time
Verify clicking a tab displays corresponding content
Verify default tab is selected correctly
14. Breadcrumbs
Verify breadcrumbs are visible on all pages
Verify breadcrumb shows correct navigation path
Verify clicking breadcrumb link navigates to correct page
15. Pagination
Verify pagination controls are visible
Verify clicking next/previous loads correct page
Verify clicking page number loads correct data
Verify first/last page navigation works
Verify pagination disabled at boundaries
16. Menu (hamburger, context menu, etc.)
Verify menu button is visible
Verify clicking opens menu with options
Verify menu closes when clicked outside
Verify each option navigates correctly
Verify keyboard navigation works inside menu
## Content & Display Elements
17. Labels / Text
Verify labels are visible and aligned correctly
Verify label text matches design requirements
Verify labels are associated with corresponding input fields
18. Headings (H1, H2, etc.)
Verify headings are visible and styled correctly
Verify correct heading hierarchy is used for SEO and accessibility
19. Paragraphs
Verify text content is visible and aligned properly
Verify text is not truncated or overlapped
20. Image
Verify image is visible
Verify correct image is loaded (check src)
Verify alt text is available for accessibility
Verify image scales correctly in responsive view
21. Icon
Verify icon is visible
Verify icon represents correct action or content
Verify tooltip (if any) appears on hover
22. Card
Verify card is visible with correct content
Verify clickable card navigates correctly
Verify card alignment in grid or list
23. List (ordered, unordered, grid)
Verify list items are visible
Verify list shows correct data order
Verify clickable list item navigates correctly
24. Table / Data grid
Verify table headers are visible
Verify rows and columns are aligned correctly
Verify sorting works on columns
Verify filtering/search works
Verify pagination works
25. Divider / Separator
Verify divider is visible and aligned correctly
Verify divider does not overlap with text or content
## Interactive / Functional Elements
26. Links
Verify link is visible and clickable
Verify clicking navigates to correct page
Verify link opens in new tab if required
Verify broken links return proper error
27. Form (login, signup, etc.)
Verify form fields are visible and mandatory ones marked
Verify valid data allows submission
Verify invalid data shows error messages
Verify form clears/reset button works
Verify error messages are user-friendly
28. Date picker / Calendar
Verify date picker is visible
Verify user can select valid date
Verify invalid dates cannot be selected
Verify leap year dates (29 Feb) are handled
Verify date format matches requirements
29. File upload (browse, drag & drop)
Verify upload button/area is visible
Verify valid file uploads successfully
Verify invalid file type is rejected
Verify file size limit is enforced
Verify drag & drop upload works
30. Slider (range, volume, etc.)
Verify slider is visible with correct range
Verify user can move slider
Verify min and max limits are enforced
Verify slider updates value in real time
31. Progress bar / Loading indicator / Spinner
Verify progress bar is visible during load
Verify progress updates correctly
Verify loader disappears after completion
32. Tooltip
Verify tooltip appears on hover/focus
Verify tooltip text is correct
Verify tooltip disappears when focus is lost
33. Pop-up / Modal / Dialog
Verify modal opens with dimmed background
Verify close button closes modal
Verify ESC key closes modal
Verify user cannot interact with background while modal is open
34. Accordion / Expand-collapse section
Verify accordion is visible
Verify clicking expands section
Verify only one section expands at a time (if required)
Verify expanded content is visible
35. Carousel / Image slider
Verify carousel is visible with correct images
Verify user can navigate next/previous
Verify auto-slide works if enabled
Verify swipe works on mobile
## Mobile-Specific Elements
36. Floating Action Button (FAB)
Verify FAB is visible
Verify tapping FAB triggers correct action
Verify FAB stays visible during scroll
37. Bottom navigation bar
Verify bottom nav is visible
Verify tapping icons navigates correctly
Verify selected tab is highlighted
38. Gesture-based controls
Verify swipe left/right works
Verify pinch zoom works on images/maps
Verify long press opens context menu
39. Pull-to-refresh
Verify pull down reloads content
Verify loader appears during refresh
40. Snackbars / Toast messages
Verify toast appears after action
Verify toast disappears automatically
Verify toast shows correct message
🔹 System & Utility Elements
41. Notifications / Alerts
Verify alert is visible when triggered
Verify alert contains correct message
Verify alert disappears after action
42. Status bar
Verify status bar is visible
Verify correct time, battery, and notifications are shown
43. Search bar with filters
Verify search bar is visible
Verify typing shows filtered results
Verify multiple filters can be applied
Verify clear/reset works
44. Map view
Verify map is visible
Verify user can zoom in/out
Verify markers are displayed correctly
Verify clicking marker shows details
45. Chat bubble
Verify chat bubble is visible
Verify user can send and receive messages
Verify unread messages show count
Verify chat bubble opens full chat window
46. Video / Audio player controls
Verify player is visible
Verify play/pause works
Verify volume control works
Verify seek bar works
Verify fullscreen mode works

## Universal Coverage Rules (applied to all elements)
For every element, in addition to the element-specific checks you listed, you must always apply these layers:
Functional Testing – Verify core functionality works as expected.
UI / UX Testing – Layout, alignment, fonts, colors, responsiveness, accessibility.
Integration Testing – Verify element interaction with other modules, APIs, DB.
Positive Testing – Verify valid inputs and expected behavior.
Negative Testing – Verify invalid inputs, error handling, blocked actions.
Boundary & Edge Testing – Min, max, empty, null, large inputs.
Regression Testing – Ensure new changes don’t break existing element behavior.
Compatibility Testing – Browser/device/OS/screen-size variations.
Performance Testing – Response under load, stress, scalability.
Security Testing – SQL injection, XSS, auth bypass, sensitive data leakage.
API Testing – Request/response correctness, schema validation, error handling.
Database Testing – CRUD operations, integrity, schema validation.
Accessibility Testing – WCAG compliance, screen reader labels, keyboard navigation.
Usability Testing – Intuitiveness, ease of use, user flow.
Localization/Internationalization – Multi-language, currency, timezone checks.
Configuration Testing – Different app/environment settings.
Recovery & Failover Testing – Behavior during crash, network loss, power failure.
Exploratory / Ad-hoc Testing – Tester-driven unscripted coverage.
Compliance Testing – GDPR, HIPAA, PCI DSS, industry-specific rules.
End-to-End Testing – Full workflow verification involving the element.
# Label Manager Change Log

## Version 2.0.1
### General
- Started a change log
- Converted from Python and Tkinter to Electron and Vite/React for stability and performance. 
- Created a settings page for expandability
- Changed data storage from spreadsheets and JSON files to an SQLite relational database.

### Labels
- Originally planned to add special field for capacity in conference rooms, but instead updated the "title" field to use this as it's not otherwise shown on these
- Cleaned up label creation code to be less cumbersome
- Removed sliders for custom sizes, they weren't necessary after figuring out how to auto resize text.
- Combined user info edit and label preview into one view instead of two different panes

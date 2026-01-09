// generic global functions, not requiring access to context-based actions

export function sortData(a, b) {
    return a > b ? 1 : a < b ? -1 : 0
}

export function parseDate(time) {
    if (time === '') return ''
    let d = formatDate(time)
    let mo = d.month > 9 ? d.month : '0' + d.month
    let day = d.day > 9 ? d.day : '0' + d.day
    return `${d.year}-${mo}-${day}`
}

export function formatDate(time) {
    if (time === '') return ''
    let newTime = time
    if (typeof time !== 'object') {
        newTime = new Date(time)
    }
    try {
        let hour = newTime.getHours()
        let minute = newTime.getMinutes()
        let wkDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thur', 'Fri', 'Sat']
        let months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
        let month = newTime.getMonth()
        let today = new Date()
        let year = newTime.getFullYear()
        let day = newTime.getDate()
        return {
            timestamp: newTime.getTime(),
            year: year,
            month: month + 1,
            monthName: months[month],
            day: day,
            hours: hour > 12 ? hour - 12 : hour,
            minutes: minute < 10 ? `0${minute}` : minute,
            wkDay: wkDays[newTime.getDay()],
            amPm: hour > 11 ? 'PM' : 'AM',
            isToday: today.getFullYear() === year && today.getMonth() === month && today.getDate() === day,
        }
    } catch (error) {
        console.log(error)
        console.log(time)
    }
}

export function parseLoc(userLoc) {
    if (userLoc == '' || userLoc?.startsWith('Room') || userLoc == 'Cubicle') return userLoc
    let loc = `#${userLoc?.replace('W', '').replace('E', '')} `

    loc += userLoc?.startsWith('E') ? 'PTS East' : userLoc?.startsWith('W') ? 'PTS West' : 'ES'
    return loc
}

export function validURL(url) {
    try {
        new URL(url)
        return true
    } catch (e) {
        return false
    }
}

export function parseClass(text) {
    let textClass = ''
    text.split('').forEach((c) => {
        if (c === ' ') {
            textClass += '-'
        } else if (c.toUpperCase() !== c.toLowerCase() || !isNaN(c)) textClass += c.toLowerCase()
    })
    return textClass
}

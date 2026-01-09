import { fetchBack, postBack, postBackJSON } from './actions'
import { sortData } from './functions'

export async function getAllUsers() {
    let allUsers = await fetchBack(`users.php?action=getAll`)
    return allUsers
}

export async function getUsersByActivity(isActive = 1) {
    let allUsers = await fetchBack(`users.php?action=allByActivity&act=${isActive}`)
    return allUsers
}

export async function getSingleUser(id) {
    let data = await fetchBack(`users.php?action=getUser&id=${id}`)
    return data.data || null
}

export async function userCount(isActive) {
    let count = await fetchBack(`users.php?action=activeCount&act=${isActive}`)
    return count.count
}

export function runSort(users, col) {
    let newSort = []
    switch (col) {
        case 'fName':
            newSort = users.sort((a, b) => {
                return sortData(a.fName.toLowerCase(), b.fName.toLowerCase())
            })
            break
        case 'lName':
            newSort = users.sort((a, b) => {
                let aName = a.lName ? a.lName : 'z'
                let bName = b.lName ? b.lName : 'z'
                return sortData(aName.toLowerCase(), bName.toLowerCase())
            })
            break
        case 'title':
            newSort = users.sort((a, b) => {
                return sortData(a.title.toLowerCase(), b.title.toLowerCase())
            })
            break
        case 'dept':
            newSort = users.sort((a, b) => {
                return sortData(a.abbr.toLowerCase(), b.abbr.toLowerCase())
            })
            break
        case 'loc':
            newSort = users.sort((a, b) => {
                let aLoc = a.loc ? a.loc : 'z'
                let bLoc = b.loc ? b.loc : 'z'
                return sortData(aLoc.toLowerCase(), bLoc.toLowerCase())
            })
            break
        case 'type':
            newSort = users.sort((a, b) => {
                let aType = a.rmType ? a.rmType : 'z'
                let bType = b.rmType ? b.rmType : 'z'
                return sortData(aType?.toLowerCase(), bType?.toLowerCase())
            })
            break
        case 'img':
            newSort = users.sort((a, b) => {
                let aImg = a.img ? a.img : 'z'
                let bImg = b.img ? b.img : 'z'
                return sortData(aImg?.toLowerCase(), bImg?.toLowerCase())
            })
            break
        default:
            newSort = users
            break
    }
    return newSort
}

export function runFilter(aF, activeUsers) {
    let fUsers = Object.values(activeUsers)
    if (aF.rmType.id !== '')
        fUsers = fUsers.filter((u) => {
            return u.rmType?.id == aF.rmType.id
        })
    if (aF.dept.id !== '')
        fUsers = fUsers.filter((u) => {
            return u.dept.id == aF.dept.id
        })
    if (aF.img.id === 0)
        fUsers = fUsers.filter((u) => {
            return !u.img || u.img == ''
        })
    else if (aF.img.id === 1) {
        fUsers = fUsers.filter((u) => {
            return u.img
        })
    }
    return fUsers
}

export async function getUser(fields, params, all = false) {
    let url = `users.php?action=findUserID&fields=${fields.join(',')}&params=`

    params.forEach((p, i) => {
        url += p ? p.trim() : 'null'
        if (i < params.length - 1) url += ','
    })
    let data = await fetchBack(url)
    if (all && data.data.length > 0) return data.data
    else if (data.data.length > 0) return data.data[0]
    else return null
}

export async function saveUser(data) {}

export async function checkSave(data) {
    let msg
    let status = 0
    let check = data.rmNum === '' ? null : await getUser(['loc'], [data.rmNum])
    let usrCheck = await getUser(['fName', 'lName'], [data.fName, data.lName])
    if (check) {
        let chFName = check.fName ? check.fName.toLowerCase().trim() : null
        let chLName = check.lName ? check.lName.toLowerCase().trim() : null
        let newFName = data.fName ? data.fName.toLowerCase().trim() : null
        let newLName = data.lName ? data.lName.toLowerCase().trim() : null
        chLName = chLName == 'null' ? null : chLName
        chFName = chFName == 'null' ? null : chFName
        msg =
            chFName == newFName && chLName == newLName
                ? (msg = `${data.fName} already exists in ${data.rmNum}`)
                : (msg = `An entry already exists for ${data.rmNum}`)
        status = 1
    } else if (usrCheck) {
        let name = data.fName
        if (data.lName) name += ` ${data.lName}`
        status = 2
        msg = `An entry already exists for ${name}`
    }
    return { status, msg }
}

export async function updateUser(data, old) {
    let usr = {
        rmType: parseInt(data.rmType.id),
        locDisplay: data.locDisplay || null,
        locHead: parseInt(data.locHead?.id) || null,
        template: parseInt(data.template.id),
    }

    if (!data.adID) {
        let saveImg = null
        if (data.dest && data.img != old.img) {
            let saved = await postBackJSON(`util.php?action=saveImg`, { src: data.src, dest: data.dest, loc: data.loc })
            saveImg = saved.data
        }
        usr = {
            ...usr,
            fName: data.fName,
            lName: data.lName || null,
            title: data.title,
            dept: parseInt(data.dept.id),
            occ: data.occ || null,
            qrText: data.qrText || null,
            img: saveImg,
            loc: parseInt(data.loc) || data.loc,
        }
    }
    // let sendData = []
    // Object.keys(usr).forEach((u) => {
    //     sendData.push({ field: u, value: usr[u] })
    // })
    // sendData.push({ field: 'id', value: data.id })

    // let res = await postBackJSON('users.php?action=saveUser', sendData)
    // if (res.status == 0) {
    //     postBack(`util.php?action=cleanUpTempByID&id=${data.id}`)
    // }
    // return res.status
    // if (data.adID && old.loc !== data.rmNum) {
    //     await window.electron.runPSScript(['updateRoom', '-id', data.id, '-rm', data.rmNum])
    // }
}

export async function saveNewUser(data) {
    let saveImg = null
    if (data.dest) {
        saveImg = postBackJSON(`util.php?action=saveImg`, { src: data.src, dest: data.dest })
    }

    // let saveImg = data.dest
    //     ? await fetchBack(encodeURI(`util.php?action=saveImg&file=${data.src}&dest=${data.dest}`))
    //     : null
    let usr = {
        fName: data.fName,
        lName: data.lName || null,
        title: data.title,
        dept: data.dept.id,
        rmType: data.rmType.id,
        loc: data.rmNum || null,
        locDisplay: data.rmDisplay || null,
        locHead: data.rmHead || null,
        img: saveImg?.data || null,
        qrText: data.qrText || null,
        adID: data.adID || null,
        template: data.template,
        occ: data.capacity || null,
    }

    let sendData = []
    Object.keys(usr).forEach((u) => {
        sendData.push({ field: u, value: usr[u] })
    })

    // let sendURL = 'users.php?action=newUser'
    // Object.keys(sendData).forEach((k) => {
    //     sendURL += `&${k}=${sendData[k]}`
    // })
    // let res = await fetchBack(sendURL)
    // return res
    let res = await postBackJSON('users.php?action=newUser', sendData)
    return res
}

export async function getAllAD(activeUsers, depts, templates) {
    let data = await fetchBack(`ps.php?action=getADUsers`)
    for (let i in data.data) {
        let c = data.data[i]
        let isActive = 1
        let exist = Object.values(activeUsers).filter((u) => u.adID == c.ObjectGUID)[0]
        let isSkip = false
        if (c.GivenName === '' || c.Title === '' || c.Company === '') isSkip = true
        if (c.GivenName === 'GivenName') isSkip = true
        if (!c.DistinguishedName.includes('OU=ISNW Users') || c.DistinguishedName.includes('OU=Disabled accounts'))
            isSkip = true
        if (c.AccountExpirationDate !== '' || c.Title.startsWith('WSUV')) isSkip = true
        if (isSkip && exist) {
            isActive = 0
        } else if (isSkip) continue

        let dept = Object.values(depts).filter((d) => d.name == c.Department)[0]

        let addr = c.StreetAddress.includes('10401') ? '' : c.StreetAddress
        let loc = null
        let locD = null
        let head = null
        let rmType = null

        if (addr.includes('E')) {
            loc = addr.replace('E', '')
            locD = `#${loc}`
            head = 2
            rmType = 8
        } else if (addr.includes('W')) {
            loc = addr.replace('W', '')
            locD = `#${loc}`
            head = 1
            rmType = 8
        } else if (!Number.isNaN(parseInt(addr))) {
            loc = addr
            locD = `#${loc}`
            rmType = 8
        } else if (addr) {
            locD = addr
            loc = ''
            addr.split('').forEach((i) => {
                if (!Number.isNaN(parseInt(i))) loc += i
            })
            rmType = 6
        }

        let tType = rmType == 8 ? 'cube' : 'noImg'
        let template = Object.values(templates).filter((t) => t.labelType == tType && t.dept == dept.id)[0]

        if (exist) {
            let sendData = []
            if (c.GivenName != exist.fName) sendData.push({ field: 'fName', value: c.GivenName })
            if (c.Surname != exist.lName) sendData.push({ field: 'lName', value: c.Surname })
            if (c.Title != exist.title) sendData.push({ field: 'title', value: c.Title })
            if (dept.id != exist.dept.id) sendData.push({ field: 'dept', value: dept.id })
            if (isActive != exist.isActive) sendData.push({ field: 'isActive', value: isActive })

            if (loc != exist.loc) {
                if (exist.loc == '' && loc == null) {
                } else {
                    sendData.push({ field: 'loc', value: loc }, { field: 'locDisplay', value: locD })
                }
            }
            if (sendData.length > 0) {
                sendData.push({ field: 'id', value: exist.id })
                let data = await postBackJSON('users.php?action=updateFromAD', sendData)
                console.log(data, JSON.stringify(sendData))
            }
        } else {
            let sendData = [
                { field: 'fName', value: c.GivenName },
                { field: 'lName', value: c.Surname },
                { field: 'title', value: c.Title },
                { field: 'dept', value: dept.id },
                { field: 'adID', value: c.ObjectGUID },
                { field: 'loc', value: loc },
                { field: 'locDisplay', value: locD },
                { field: 'locHead', value: head },
                { field: 'template', value: template.id },
                { field: 'isActive', value: isActive },
                { field: 'rmType', value: rmType },
            ]
            // console.log(JSON.stringify(sendData))
            // let data = await postBackJSON('users.php?action=saveFromAD', sendData)
            // console.log(data)
        }
    }
}

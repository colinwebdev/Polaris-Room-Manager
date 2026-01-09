import { fetchBack, postBackJSON, postBack } from './actions'
import { parseClass } from './functions'

export async function generateQR(path, link, color) {
    let data = await fetchBack(`py.php?action=generateQR&path=${path}&text=${link}&color=${color}`)
    if (data.status !== 0) {
        return false
    } else {
        return true
    }
}

export async function getRmTypes() {
    let data = await fetchBack(`rmTypes.php?action=allActive`)
    let rmTypes = []
    Object.values(data.data).forEach((d) => {
        d.class = parseClass(d.name)
        rmTypes.push(d)
    })
    return rmTypes
}

export async function getHeads() {
    let data = await fetchBack(`rmTypes.php?action=getHeads`)
    let heads = []
    Object.values(data.data).forEach((d) => {
        d.class = parseClass(d.name)
        heads.push(d)
    })
    return heads
}

export function formatRm(num, rm) {
    if (!rm || !num) return num
    let loc = num
    if (rm.name.toLowerCase().includes('cub')) loc = `#${num}`
    else if (Number.isInteger(parseInt(num))) loc = `Room ${num}`
    return loc
}

export async function loadLabel(userData, fileName, func) {
    // console.log(userData)
    if (Object.keys(userData).length === 0) return { status: 1 }
    if (!userData.rmType) return { status: 2 }
    let fullName = userData.fName
    fullName += userData.lName ? ` ${userData.lName}` : ''
    let sendData = {
        func,
        fileName,
        userData: {
            ...userData,
            name: fullName,
        },
    }
    let data = await postBack('py.php?action=tempLabel', JSON.stringify(sendData))
    return data
}

export async function forBatchExport(userData, dir) {
    if (Object.keys(userData).length === 0) return { status: 1 }
    if (!userData.rmType) return { status: 2 }
    let sendData = {
        userData,
        dir,
    }
    let data = await postBackJSON('py.php?action=forBatch', sendData)
    return data.status
}

export async function exportBatch(dir, loc) {
    let data = await fetchBack(`py.php?action=exportBatch&dir=${dir}&loc=${loc}`)
}

export async function getTemplates() {
    let data = await fetchBack(`labels.php?action=getTemplates`)
    let templates = []
    Object.values(data.data).forEach((d) => {
        d.class = parseClass(d.name)
        templates.push(d)
    })
    return templates
}

export async function findTemplate(usr, img) {
    let type = usr.rmType.id == 8 ? 'cube' : img ? 'img' : 'noImg'
    let data = await fetchBack(`labels.php?action=getTemplate&type=${type}&dept=${usr.dept.id}`)
    if (data.status == 0) return data.data
    else return 1
}

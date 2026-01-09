import { formatDate } from './functions'

const backEnd = 'http://localhost:8181/polaris/'

export async function fetchBack(addURL) {
    let url = encodeURI(backEnd + addURL)
    let res = await fetch(url)
    let resC = res.clone()
    let json
    try {
        json = await res.json()
    } catch (error) {
        console.log(url)
        console.log(error)
        console.log(await resC.text())
    }
    return json
}

export async function postBack(addURL, data) {
    let url = encodeURI(backEnd + addURL)
    let res = await fetch(url, {
        method: 'POST',
        body: data,
    })
    let resC = res.clone()
    let json
    try {
        json = await res.json()
    } catch (error) {
        console.log(url)
        console.log(error)
        console.log(await resC.text())
    }
    return json
}

export async function postBackJSON(addURL, data) {
    let url = encodeURI(backEnd + addURL)
    let res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    })
    let resC = res.clone()
    let json
    try {
        json = await res.json()
    } catch (error) {
        console.log(url)
        console.log(error)
        console.log(await resC.text())
    }
    return json
}

export async function openFile(file) {}

export async function getNextID(table, col = 'id') {}

export async function getLastAD() {}

export async function fetchTemp() {}

export async function getPrefs() {
    return await fetchBack('getPrefs.php')
}

export async function getAllActive(table) {
    let data = await fetchBack(`util.php?action=getAllActive&table=${table}`)
    return data
}



import { fetchBack } from './actions'
import { parseClass } from './functions'

export async function getDept(id) {
    let data = await fetchBack(`depts.php?action=getById&id=${id}`)
    return data
}

export async function getDepts() {
    let data = await fetchBack(`depts.php?action=allActive`)
    let depts = []
    Object.values(data.data).forEach((d) => {
        d.class = parseClass(d.name)
        depts.push(d)
    })
    return depts
}

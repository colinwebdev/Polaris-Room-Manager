import { postBack, postBackJSON } from './actions'

// export async function delImg() {
//     let dImg = userData.img
//     userData.img = null
//     dImg = dImg.split('/')
//     dImg = dImg.pop()
//     // await delFile(dImg)
//     dispatch({ [formType]: { ...userData, img: null, delImg: true } })
// }

export async function delFile(file) {
    let data = await fetchBack(`util.php?action=delFile&file=${file}`)
    return data
}

export async function handleImg(selImg) {
    let fData = new FormData()
    fData.append('img', selImg, selImg.name)
    let origName = selImg.name.split('.')
    let fileName = `${Date.now()}-temp.${origName.pop()}`
    fData.append('tempName', fileName)
    fData.append('saveType', 'temp')
    await postBack('util.php?action=postImg', fData)
    return fileName
}

export async function cleanTemp() {
    fetchBack(`util.php?action=cleanUpTemp`)
}

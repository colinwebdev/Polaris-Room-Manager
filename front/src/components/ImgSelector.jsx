import { useContext, useEffect, useState } from 'react'
import LabelsContext from '../context/context'
import { generateQR } from '../context/labelActions'
import { postBack } from '../context/actions'
import Icon from '../assets/icons'
import { validURL } from '../context/functions'

export default function ImgSelector() {
    let { dispatch, editData, addData, prefs, activePage, resetForm } = useContext(LabelsContext)
    let [qrNeed, setQrNeed] = useState(false)
    let [userData, setUserData] = useState({})
    let [qrLink, setQrLink] = useState('unset')
    let [formType, setFormType] = useState(null)
    let [generating, setGenerating] = useState(false)
    let [overlay, setOverlay] = useState(<></>)
    let [tempDir, setTempDir] = useState('')

    useEffect(() => {
        setTempDir(prefs.tempDir)
    }, [prefs])

    useEffect(() => {
        setFormType(activePage == 'add' ? 'addData' : 'editData')
    }, [activePage])

    useEffect(() => {
        let img = editData?.img || ''
        if (resetForm) {
            img = ''
            setTimeout(() => {
                dispatch({ resetForm: false })
            }, 100)
        }
        if (activePage === 'add' && addData) {
            setUserData({ ...addData, img: img })
        } else if (activePage === 'edit' && editData) {
            setUserData({ ...editData, img: img })
        }
        makeOverlay()
    }, [editData, addData])

    useEffect(() => {
        if (!userData) return
        let link = userData.qrText

        if (qrLink != 'unset' && qrLink != link) {
            if (validURL(link)) generate(link)
        }

        if (!link && qrLink && qrLink != 'unset') delImg()
        setQrLink(userData.qrText)
        if (userData.rmType?.allowQR == 1) setQrNeed(true)
        makeOverlay()
    }, [userData])

    // async function handleImgSelect(e) {
    //     let selImg = e.target.files[0]
    //     if (!selImg.type.startsWith('image/')) return
    //     let fData = new FormData()
    //     fData.append('img', selImg, selImg.name)
    //     let origName = selImg.name.split('.')
    //     let fileName = `${Date.now()}-temp.${origName[origName.length - 1]}`
    //     fData.append('tempName', fileName)
    //     fData.append('saveType', 'temp')
    //     let upData = await postBack('util.php?action=postImg', fData)
    //     if (upData.data) {
    //         dispatch({ [formType]: { ...userData, img: tempDir + fileName, pending: true } })
    //         userData.img = tempDir + fileName
    //     }
    // }

    // async function generate(link) {
    //     if (!link) return
    //     if (!userData.dept) return
    //     dispatch({ status: 'Generating QR Code...' })
    //     setGenerating(true)
    //     let color = prefs.colors[userData.dept.abbr].main
    //     let fileName = `${userData.loc || 'temp-' + Date.now()}-qrCode.png`
    //     if (await generateQR(fileName, link, color)) {
    //         setTimeout(() => {
    //             dispatch({ [formType]: { ...userData, img: tempDir + fileName } })
    //             userData.img = tempDir + fileName
    //         }, 100)
    //     }
    //     setGenerating(false)
    //     dispatch({ status: '' })
    //     makeOverlay()
    // }

    function qrBtn() {
        if (userData.qrText && userData.qrText !== '') {
            return <div className='qrNeed'>Department needed to generate a QR Code</div>
        } else if (!userData.img || userData.img == '') {
            return (
                <div className='qrNeed'>
                    Want a QR Code?
                    <br />
                    Enter a valid link and one will auto generate
                </div>
            )
        }
    }

    // async function delImg() {
    //     let dImg = userData.img
    //     userData.img = null
    //     dImg = dImg.split('/')
    //     dImg = dImg.pop()
    //     // await delFile(dImg)
    //     dispatch({ [formType]: { ...userData, img: null, delImg: true } })
    // }

    function makeOverlay() {
        let isImg = userData.img && userData.img !== ''
        if (formType == 'editData') {
            setOverlay(
                <>
                    {isImg && (
                        <div className='tooltip' data-tip='Remove Image'>
                            <div className='btn btn-error' onClick={delImg}>
                                <Icon svg='ban' size='5' />
                            </div>
                        </div>
                    )}
                    <div className='tooltip' data-tip={isImg ? 'Change Image' : 'Select Image'}>
                        <label htmlFor='getFile' className='btn btn-primary'>
                            <Icon svg='image' size='7' />
                            <input type='file' id='getFile' name='getFile' onChange={handleImgSelect} />
                        </label>
                    </div>
                </>
            )
        } else {
            if (!userData && !qrNeed) {
                setOverlay(<></>)
            } else if (generating) {
                setOverlay(
                    <div className='imgDisplay load' key='load'>
                        <span className='loading loading-spinner'></span>
                        <Icon svg='qr' size='12' />
                    </div>
                )
            } else {
                setOverlay(
                    <div className={`imgDisplay ${isImg ? 'hasImg' : 'noImg'}`} key={isImg ? 'img' : 'noImg'}>
                        {isImg && <img src={userData.img} />}
                        <div className={`overlay ${isImg ? 'hoverHide' : 'noImg vertStack'}`}>
                            {!isImg && qrBtn()}
                            <label htmlFor='getFile' className='btn btn-primary'>
                                {isImg ? 'Select' : <Icon svg='image' size='7' />}
                                <input type='file' id='getFile' name='getFile' onChange={handleImgSelect} />
                            </label>
                            {isImg && (
                                <div className='btn btn-error' onClick={delImg}>
                                    <Icon svg='ban' size='5' />
                                </div>
                            )}
                        </div>
                    </div>
                )
            }
        }
    }

    return overlay
}

// temp C:\xampp_lite\www\polaris\temp\usrData-1765403252.json "C:\xampp_lite\www\polaris\templates\corpRoom.png" "C:\xampp_lite\www\polaris\temp\333-1765403250066.png"

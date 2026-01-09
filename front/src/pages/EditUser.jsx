import { useParams, useNavigate } from 'react-router-dom'
import { useContext, useEffect, useState } from 'react'
import LabelsContext from '../context/context'
import { getRmTypes, getHeads, formatRm, loadLabel, generateQR } from '../context/labelActions'
import { updateUser, getSingleUser } from '../context/userActions'
import { handleImg, delFile } from '../context/fileActions'
import { validURL } from '../context/functions'
import Icon from '../assets/icons'
// import RoomSelect from '../components/RoomSelect'

export default function EditUser() {
    let nav = useNavigate()
    let { dispatch, editData, prefs, depts, rmTypes, locHeads, activeUsers, templates } = useContext(LabelsContext)
    let { userID } = useParams()
    let [isChanged, setIsChanged] = useState(false)
    let [workURL, setWorkURL] = useState(null)
    let [custDisplay, setCustDisplay] = useState(false)
    let [isReady, setIsReady] = useState(false)
    let [dataStatus, setDataStatus] = useState(0)
    let [startTime, setStartTime] = useState(0)
    let [labelStatus, seLabelStatus] = useState('waiting')
    let [imgPath, setImgPath] = useState('')
    let [imgSrc, setImgSrc] = useState(null)
    let [img, setImg] = useState(null)

    let initialState = {
        fName: '',
        lName: '',
        title: '',
        dept: {},
        rmType: {},
        id: '',
        loc: '',
        locDisplay: '',
        locHead: {},
        qrText: '',
        isActive: true,
        occ: '',
        template: '',
        adID: '',
    }

    let [formData, setFormData] = useState(initialState)
    let { fName, lName, title, dept, rmType, loc, locDisplay, locHead, adID, qrText, isActive, occ, template } =
        formData

    useEffect(() => {
        dispatch({ activePage: 'edit' })
    }, [])

    useEffect(() => {
        let ready = Object.keys(depts).length > 0 && Object.keys(rmTypes).length > 0 && Object.keys(locHeads).length > 0
        setIsReady(ready)
        if (ready) {
            setDataStatus(1)
            getStarted()
        }
    }, [depts, rmTypes, locHeads])

    useEffect(() => {
        if (!custDisplay) {
            let rmDisplay = formatRm(loc, rmType)
            if (rmDisplay) setFormData((prev) => ({ ...prev, locDisplay: rmDisplay }))
        }
    }, [loc, rmType])

    useEffect(() => {
        if (dataStatus < 10) return
        dispatch({
            editData: {
                ...editData,
                ...formData,
                pending: isChanged,
                img,
                imgSrc,
            },
        })
        if (dataStatus > 10) getLabel()
    }, [formData, img])

    async function getStarted() {
        setStartTime(Date.now())
        setDataStatus(2)
        let usr = {}
        if (editData?.id === userID) {
            Object.keys(formData).forEach((k) => {
                usr[k] = editData[k]
                usr.id = editData.id
            })
            if (editData.img) {
                setImg(editData.img)
            }
            setIsChanged(editData.pending)
        } else {
            usr = activeUsers[userID]
            if (!usr) {
                usr = await getSingleUser(userID)
                usr.dept = depts[usr.dept] || ''
                usr.rmType = rmTypes[usr.rmType] || ''
                usr.locHead = locHeads[usr.locHead] || ''
                usr.template = templates[usr.template] || ''
            }
            if (usr.img) {
                handleImgSet({ img: usr.img, src: 'static' })
            }
        }

        // React gets cranky if values are null, so set to an empty string
        Object.keys(usr).forEach((u) => {
            usr[u] = usr[u] || ''
        })
        setFormData(usr)
        setDataStatus(12)
    }

    async function getLabel(func = 'temp') {
        if (!isReady) return
        if (labelStatus == 'getting') return
        if (typeof func != 'string') func = 'temp'
        dispatch({ status: 'Generating label...' })

        let fileName = func == 'temp' ? `${loc}-${startTime}.png` : prefs.exportDir

        let usr = formData
        let labelType = imgPath ? 'img' : 'noImg'
        let nT = Object.values(templates).filter((t) => {
            return t.dept == usr.dept.id && t.labelType == labelType
        })
        usr.template = nT[0] || usr.template
        usr.img = imgSrc == 'temp' ? prefs.backTemp : imgSrc == 'static' ? prefs.backImgs : ''
        usr.img += usr.img ? `\\${img}` : ''
        let labelData = await loadLabel(usr, fileName, func)
        dispatch({ status: '' })
        seLabelStatus(labelData.status == 0 ? 'done' : labelData.status == 2 ? 'noLabel' : 'error')
        if (labelData.status == 0 && func == 'temp') setWorkURL(prefs.tempDir + fileName)
        else if (labelData.data?.trace) {
            console.log(file.data.trace)
            setWorkURL(null)
            seLabelStatus('error')
        }
    }

    function selectRoom(e) {
        e.preventDefault()
    }

    async function exportLabel(e) {
        e.preventDefault()
        dispatch({ status: 'Exporting label...' })
        let exportDir = prefs.exportDir
        let res = await getLabel('export')
        // FIX shouldn't be export dir, that's handled on backend
        // if (res.status === 0) {
        //     dispatch({ status: 'Opening label in external program' })
        //     openFile(res.data.file)
        //     setTimeout(() => {
        //         dispatch({ status: '' })
        //     }, 5000)
        // } else {
        //     console.log(res.data.trace)
        //     dispatch({ status: 'Could not generate label' })
        // }
    }

    function clearForm(e) {
        // change to RESET form
        e.preventDefault()
        setFormData(initialState)
        setIsChanged(false)
        dispatch({ addData: null })
    }

    function deleteUser(e) {
        e.preventDefault()
        delUser(userID)
        nav('/')
    }

    function restoreUser() {
        resUser(userID)
        setFormData((prev) => ({
            ...prev,
            isActive: true,
        }))
    }

    function delImg() {
        if (imgSrc == 'temp') {
            // setFormData((prev) => ({ ...prev, img: '' }))
            setImg('')
            setImgSrc(null)
            setImgPath(null)
        } else {
            setImgSrc('del')
            setImgPath('')
            setIsChanged(true)
        }
    }

    function handleImgSet(data) {
        setImg(data.img)
        let newPath = data.src == 'temp' ? prefs.backTemp : data.src == 'static' ? prefs.backImgs : ''
        setImgPath(`${newPath}\\${data.img}`)
        setImgSrc(data.src)
    }

    async function handleImgSelect(e) {
        let selImg = e.target.files[0]
        if (!selImg.type.startsWith('image/')) return
        let fileName = await handleImg(selImg)
        if (fileName) {
            setIsChanged(true)
            handleImgSet({ img: fileName, src: 'temp' })
        }
    }

    async function handleSubmit(e) {
        e.preventDefault()
        dispatch({ status: 'Checking data...' })
        let isErr = false
        if (fName === '') {
            document.querySelector('#fName').classList.add('border-error')
            isErr = true
        }
        if (!rmType) {
            document.querySelector('#typeChoice').classList.add('border-error')
            isErr = true
        }
        if (dept === '') {
            document.querySelector('#deptChoice').classList.add('border-error')
            isErr = true
        }
        if (loc === '') {
            document.querySelector('#rmNum').classList.add('border-error')
            isErr = true
        }
        if (!isErr) {
            dispatch({ status: 'Saving...' })
            let usr = { ...formData, dest: null }
            if (usr.img && editData.delImg) {
                console.log(usr.img)
            }

            if (img) {
                let ext = img.split('.').pop()
                usr.dest = `${prefs.backImgs}\\${loc}-${Date.now()}.${ext}`
                usr.src = imgPath
                usr.img = img
            }
            if (imgSrc == 'del') delFile(`${prefs.backImgs}\\${img}`)
            let status = await updateUser(usr, activeUsers[userID])
            if (status == 0) {
                // dispatch({
                //     editData: {
                //         ...editData,
                //         pending: false,
                //     },
                // })
                dispatch({ status: '' })
            } else {
                dispatch({ status: "Couldn't save user data" })
            }
        } else {
            dispatch({ status: 'Please check form data' })
        }

        setIsChanged(false)
    }

    async function handleQR(text) {
        if (!validURL(text)) return
        dispatch({ status: 'Generating QR Code...' })
        let color = prefs.colors[dept.abbr].main
        let fileName = `${loc}-${Date.now()}-qrCode.png`
        if (await generateQR(fileName, text, color)) {
            setTimeout(() => {
                handleImgSet({ img: fileName, src: 'temp' })
            }, 100)
        }
    }

    function handleChange(e) {
        e.target.classList.remove('border-error')
        setIsChanged(true)
        let target = e.target.tagName === 'SPAN' ? e.target.parentNode : e.target
        let field = target.dataset.field ? target.dataset.field : target.id
        let text = target.value || target.dataset.value || target.dataset.id
        let fieldID = target.dataset.id
        document.querySelector(`#${field}`)?.classList?.remove('border-error')
        if (field === 'dept') {
            text = fieldID ? depts[fieldID] : ''
        } else if (field == 'rmType') {
            document.querySelector('#typeChoice').classList?.remove('border-error')
            text = fieldID ? rmTypes[fieldID] : ''
        } else if (field == 'rmHead') {
            text = fieldID ? locHeads[fieldID] : ''
        } else if (field == 'occ') {
            text = Math.floor(text)
        } else if (field == 'qrText') handleQR(text)

        setFormData((prev) => ({
            ...prev,
            [field]: text,
        }))
    }

    return (
        <main className='pageWrap' key={userID ? userID : 'add'}>
            <div className='header'>
                <h1>Edit Label Data for {`${fName} ${lName}`}</h1>
            </div>
            <form onSubmit={handleSubmit} className='editForm'>
                <div className='editCols'>
                    <div className='left'>
                        <label className='label'>Name</label>
                        {adID ? (
                            <span className='adDisplay input'>{`${fName} ${lName}`}</span>
                        ) : (
                            <>
                                <input
                                    type='text'
                                    value={fName}
                                    className='input'
                                    onChange={handleChange}
                                    id='fName'
                                    placeholder={adID ? 'First' : ''}
                                    onBlur={getLabel}
                                />
                                {lName !== '' && (
                                    <input
                                        type='text'
                                        value={lName}
                                        className='input'
                                        onChange={handleChange}
                                        id='lName'
                                        placeholder='Last'
                                    />
                                )}
                            </>
                        )}

                        <label htmlFor='' className='label'>
                            {rmType.name == 'Multipurpose' ? 'Subtitle' : 'Title'}
                        </label>
                        {adID ? (
                            <span className='adDisplay input'>{title}</span>
                        ) : (
                            <input
                                type='text'
                                value={title}
                                className='input'
                                id='title'
                                onChange={handleChange}
                                onBlur={getLabel}
                            />
                        )}

                        <label htmlFor='' className='label'>
                            Dept
                        </label>
                        {adID ? (
                            <span className='adDisplay input'>{dept.name}</span>
                        ) : (
                            <details className='dropdown' id='dept'>
                                <summary className='input' id='deptChoice'>
                                    <span className='deptChoice choice'>{dept.name}</span>
                                    <Icon svg='chevDown' />
                                </summary>
                                <ul className='menu dropdown-content'>
                                    {Object.values(depts)?.map((d) => {
                                        return (
                                            <li key={d.id} data-field='dept' data-id={d.id} onClick={handleChange}>
                                                {d.name}
                                            </li>
                                        )
                                    })}
                                </ul>
                            </details>
                        )}

                        <label htmlFor='' className='label'>
                            Rm
                        </label>
                        {adID ? (
                            <span className='adDisplay input'>{loc}</span>
                        ) : (
                            <input
                                type='text'
                                value={loc}
                                className='input'
                                id='loc'
                                onChange={handleChange}
                                onBlur={getLabel}
                            />
                        )}
                        {/* <RoomSelect /> */}

                        <label htmlFor='' className='label'>
                            Rm Display
                        </label>
                        {!custDisplay ? (
                            <div className='row'>
                                <span className='adDisplay input'>{locDisplay}</span>
                                <div
                                    className='btn'
                                    onClick={() => {
                                        setCustDisplay(true)
                                    }}
                                >
                                    <Icon svg='edit' size='6' />
                                </div>
                            </div>
                        ) : (
                            <input
                                type='text'
                                value={locDisplay}
                                className='input'
                                id='locDisplay'
                                onChange={handleChange}
                            />
                        )}

                        <label htmlFor='' className='label'>
                            Type
                        </label>
                        <details className='dropdown' id='rmType'>
                            <summary className='input' id='typeChoice'>
                                <span className='typeChoice choice'>{rmType.name}</span>
                                <Icon svg='chevDown' />
                            </summary>
                            <ul className='menu dropdown-content'>
                                <li key='none' data-field='rmType' data-value='' data-id='' onClick={handleChange}>
                                    <span></span>
                                </li>
                                {Object.values(rmTypes).map((d) => {
                                    return (
                                        <li key={d.id} data-field='rmType' data-id={d.id} onClick={handleChange}>
                                            {d.name}
                                        </li>
                                    )
                                })}
                            </ul>
                        </details>
                        {rmType?.allowQR == 1 && (
                            <>
                                {' '}
                                <label htmlFor='' className='label'>
                                    QR Link
                                </label>
                                <input
                                    type='text'
                                    className='input'
                                    id='qrText'
                                    value={qrText}
                                    onChange={handleChange}
                                />
                                <label htmlFor='' className='label'>
                                    Capacity
                                </label>
                                <div className='withSubtext'>
                                    <input
                                        type='number'
                                        className='input'
                                        id='occ'
                                        value={occ}
                                        onChange={handleChange}
                                        min='1'
                                        max='100'
                                    />
                                    {/* <span className='sub'>Must be a valid link</span> */}
                                </div>
                            </>
                        )}

                        <div className='submitBtn'>
                            {!adID && isActive && (
                                <button
                                    className='btn btn-error'
                                    onClick={(e) => {
                                        e.preventDefault()
                                        document.querySelector('#confirmDel').showModal()
                                    }}
                                >
                                    <Icon svg='trash' size='7' />
                                </button>
                            )}
                            {!adID && !isActive && (
                                <button
                                    className='btn btn-info'
                                    onClick={(e) => {
                                        e.preventDefault()
                                        document.querySelector('#confirmRes').showModal()
                                    }}
                                >
                                    <Icon svg='restore' size='7' />
                                </button>
                            )}
                            <div className='grow'></div>
                            <div className='btnWrap relative'>
                                <button type='submit' className='btn btn-primary' id='saveBtn' disabled={!isChanged}>
                                    <Icon svg='save' size='7' />
                                </button>
                                <div className='err'>Error message</div>
                            </div>
                        </div>
                    </div>

                    <div className='right'>
                        <div className='labelControl'>
                            <div className='tooltip' data-tip='Refresh Label'>
                                <button
                                    className='btn btn-primary'
                                    onClick={(e) => {
                                        e.preventDefault()
                                        getLabel()
                                    }}
                                >
                                    <Icon svg='refresh' size='6' />
                                </button>
                            </div>
                            <div className='grow'></div>
                            {/* <ImgSelector /> */}

                            <>
                                {imgPath && (
                                    <div className='tooltip' data-tip='Remove Image'>
                                        <div className='btn btn-error' onClick={delImg}>
                                            <Icon svg='ban' size='5' />
                                        </div>
                                    </div>
                                )}
                                <div className='tooltip' data-tip={imgPath ? 'Change Image' : 'Select Image'}>
                                    <label htmlFor='getFile' className='btn btn-primary'>
                                        <Icon svg='image' size='7' />
                                        <input type='file' id='getFile' name='getFile' onChange={handleImgSelect} />
                                    </label>
                                </div>
                            </>

                            <div className='tooltip' data-tip='Export Label'>
                                <button type='submit' className='btn btn-primary' onClick={exportLabel}>
                                    <Icon svg='export' size='6' />
                                </button>
                            </div>
                        </div>
                        <div className='labelDisplay'>
                            {labelStatus == 'getting' && <span className='loading loading-spinner loading-xl'></span>}
                            {labelStatus == 'done' && <img src={`${workURL}?${Date.now()}`} />}
                            {labelStatus === 'error' && (
                                <div className='imgErr'>Error loading image, please check console</div>
                            )}
                            {labelStatus === 'noLabel' && (
                                <div className='imgErr'>
                                    No label assigned to this user. <br />
                                    Please check settings and try again.
                                    <br />
                                    <strong>Note:</strong> User must have a location and room type assigned
                                    {adID && (
                                        <>
                                            <br />
                                            <br />
                                            Room assignment for this user can only be handled in Active Directory at
                                            this time.
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </form>

            <dialog id='confirmRes' className='modal'>
                <div className='modal-box'>
                    <h3 className='font-bold text-lg'>
                        Restore {fName} {lName}?
                    </h3>
                    <div className='modal-action'>
                        <form method='dialog'>
                            <button className='btn'>Cancel</button>
                            <button className='btn btn-info' onClick={restoreUser}>
                                Restore
                            </button>
                        </form>
                    </div>
                </div>
            </dialog>
        </main>
    )
}

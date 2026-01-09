import { useNavigate } from 'react-router-dom'
import { useContext, useEffect, useState } from 'react'
import LabelsContext from '../context/context'
import { formatRm } from '../context/labelActions'
import { saveNewUser, checkSave } from '../context/userActions'
import Icon from '../assets/icons'
import ImgSelector from '../components/ImgSelector'

export default function AddUser() {
    let nav = useNavigate()
    let { dispatch, addData, prefs, depts, rmTypes, locHeads, activeUsers } = useContext(LabelsContext)
    let [isChanged, setIsChanged] = useState(false)
    let [warn, setWarn] = useState('')
    let [softWarn, setSoftWarn] = useState(false)
    let [custDisplay, setCustDisplay] = useState(false)
    let [isReady, setIsReady] = useState(false)
    let [img, setImg] = useState(null)

    let initialState = {
        fName: '',
        title: 'Room',
        dept: '',
        rmNum: '',
        rmType: '',
        qrText: '',
        rmDisplay: '',
        rmHead: '',
        rmHeadText: '',
    }

    let [formData, setFormData] = useState(initialState)
    let { fName, title, dept, rmNum, rmType, qrText, rmDisplay, rmHead, rmHeadText } = formData

    useEffect(() => {
        dispatch({ activePage: 'add', status: '' })
        getStarted()
    }, [])

    useEffect(() => {
        dispatch({
            'addData': {
                ...formData,
                pending: isChanged,
            },
        })
    }, [formData, img])

    useEffect(() => {
        if (!addData?.img) return
        if (addData.img !== img) {
            setImg(addData.img)
            setIsChanged(true)
        }
    }, [addData])

    useEffect(() => {
        if (!custDisplay) {
            let rmDisplay = formatRm(rmNum, rmType)
            if (rmDisplay) setFormData((prev) => ({ ...prev, rmDisplay: rmDisplay }))
        }
    }, [rmNum])

    useEffect(() => {
        if (isReady && !rmType) {
            setFormData((prev) => ({
                ...prev,
                title: 'Room',
                rmType: rmTypes[2],
            }))
        }
    }, [rmTypes])

    useEffect(() => {
        setIsReady(Object.keys(depts).length > 0 && Object.keys(rmTypes).length > 0 && Object.keys(locHeads).length > 0)
    }, [depts, rmTypes, locHeads])

    async function getStarted() {
        if (addData) {
            let checkChange = false
            Object.keys(formData).forEach((k) => {
                if (k == 'pending' || (k == 'typeName' && formData[k] == '')) {
                } else if (addData[k] !== formData[k]) {
                    checkChange = true
                }
            })
            setFormData(() => ({
                ...addData,
            }))
            if (checkChange) setIsChanged(true)
        }
        let setData = {}
        dispatch(setData)
    }

    function findMulti() {
        return Object.values(rmTypes)?.filter((t) => t.name == 'Multipurpose')[0]
    }

    function clearForm() {
        setFormData(initialState)
        setIsChanged(false)
        dispatch({ addData: null })
        let multi = findMulti()
        setRoom(multi)
        dispatch({ resetForm: true })
        setFormData((prev) => ({
            ...prev,
            title: 'Room',
            typeName: multi.name,
        }))
    }

    async function handleSubmit(e) {
        e.preventDefault()
        dispatch({ status: 'Checking data...' })
        let isErr = false
        if (fName == '') {
            document.querySelector('#fName').classList.add('border-error')
            isErr = true
        }
        if (title == '') {
            document.querySelector('#title').classList.add('border-error')
            isErr = true
        }
        if (dept == '') {
            document.querySelector('#deptChoice').classList.add('border-error')
            isErr = true
        }
        if (rmNum == '') {
            document.querySelector('#rmNum').classList.add('border-error')
            isErr = true
        }
        if (!isErr) {
            dispatch({ status: 'Checking existing data...' })
            let saveCheck = await checkSave({ ...addData, ...formData })
            dispatch({ status: '' })
            if (saveCheck.status !== 0) {
                setSoftWarn(saveCheck.status == 2)
                setWarn(saveCheck.msg)
                let box = document.querySelector('#exists')
                box.showModal()
                box.querySelector('.btn-error').addEventListener('click', (e) => {
                    e.preventDefault()
                    nav(`/edit/${saveCheck.id}`)
                })
            } else {
                saveUser()
            }
        } else {
            dispatch({ status: 'Please check form data' })
        }
    }

    async function saveUser() {
        dispatch({ status: 'Saving user data...' })
        let saveImg = null
        if (img && img !== '') {
            let p = img.split('.')
            saveImg = `${rmNum}-${Date.now()}.${p[p.length - 1]}`
        }
        let imgDest = saveImg ? `${prefs.imgDir}${saveImg}` : null

        let save = await saveNewUser({ ...addData, ...formData, dest: imgDest })
        if (save.status == 0) {
            let usr = save.data[0]
            dispatch({ status: 'Saved successfully!' })
            dispatch({ activeUsers: { ...activeUsers, [usr.id]: usr } })
            dispatch({ addData: null })
            setIsChanged(false)
            nav(`/edit/${usr.id}`)
        } else {
            dispatch({ status: 'Something went wrong...' })
        }
    }

    function handleChange(e) {
        e.target.classList.remove('border-error')
        setIsChanged(true)
        let target = e.target.tagName == 'SPAN' ? e.target.parentNode : e.target
        let field = target.dataset.field ? target.dataset.field : target.id
        let text = target.dataset.value ? target.dataset.value : target.value
        let fieldID = target.dataset.id
        document.querySelector(`#${field}`)?.classList?.remove('border-error')
        if (field == 'dept') {
            text = fieldID ? depts[target.dataset.id] : ''
        } else if (field == 'rmDisplay') {
            setCustDisplay(text != '')
        } else if (field == 'rmType') {
            text = fieldID ? rmTypes[target.dataset.id] : ''
        } else if (field == 'rmHead') {
            text = fieldID ? locHeads[target.dataset.id] : ''
        }
        setFormData((prev) => ({
            ...prev,
            [field]: text,
        }))
    }

    return (
        <main className='pageWrap' key='add'>
            <div className='header'>
                <h1>Add New</h1>
            </div>
            <div className='clear'>
                <button
                    className='btn'
                    onClick={(e) => {
                        e.preventDefault()
                        clearForm()
                    }}
                >
                    Reset
                </button>
            </div>
            <form onSubmit={handleSubmit} className='newForm' encType='multipart/form-data'>
                <div className='cols'>
                    <div className='left'>
                        <div className='row'>
                            <label className='label'>{rmType.name == 'Multipurpose' ? 'Title' : 'Name'}</label>

                            <input type='text' value={fName} className='input' onChange={handleChange} id='fName' />
                        </div>
                        <div className='row'>
                            <label className='label'>{rmType.name == 'Multipurpose' ? 'Subtitle' : 'Title'}</label>
                            <div className='withSubtext'>
                                <input type='text' value={title} className='input' id='title' onChange={handleChange} />
                                <span className='sub'>User title or room subtitle, set to "Room" to not display</span>
                            </div>
                        </div>
                        <div className='row'>
                            <label htmlFor='' className='label'>
                                Department
                            </label>
                            <details className='dropdown' id='dept'>
                                <summary className='input' id='deptChoice'>
                                    <span className='deptChoice choice'>{dept.name}</span>
                                    <Icon svg='chevDown' />
                                </summary>
                                <ul className='menu dropdown-content'>
                                    {Object.values(depts)?.map((d) => {
                                        return (
                                            <li
                                                key={d.id}
                                                data-field='dept'
                                                data-id={d.id}
                                                data-value={d.name}
                                                onClick={handleChange}
                                            >
                                                {d.name}
                                            </li>
                                        )
                                    })}
                                </ul>
                            </details>
                        </div>
                        <div className='row'>
                            <label htmlFor='' className='label'>
                                <span>Room Number</span>
                            </label>
                            <div className='withSubtext'>
                                <input type='text' value={rmNum} className='input' id='rmNum' onChange={handleChange} />
                                <span className='sub'>
                                    Location designation only. See [to be added] for cubicle designations
                                </span>
                            </div>
                        </div>
                        <div className='row'>
                            <label htmlFor='' className='label'>
                                <span>Room Display</span>
                            </label>
                            <div className='withSubtext'>
                                <input
                                    type='text'
                                    value={rmDisplay}
                                    className='input'
                                    id='rmDisplay'
                                    onChange={handleChange}
                                />
                                <span className='sub'>Mostly for cubicles and non-standard numbered rooms</span>
                            </div>
                        </div>
                        {dept.id == 2 && rmType.id == 5 && (
                            <div className='row'>
                                <label htmlFor='' className='label'>
                                    Header
                                </label>
                                <details className='dropdown' id='rmHead'>
                                    <summary className='input' id='headChoice'>
                                        <span className='headChoice choice'>{rmHead.name}</span>
                                        <Icon svg='chevDown' />
                                    </summary>
                                    <ul className='menu dropdown-content'>
                                        <li
                                            key='none'
                                            data-field='rmHead'
                                            data-value=''
                                            data-id=''
                                            onClick={handleChange}
                                        >
                                            <span></span>
                                        </li>
                                        {Object.values(locHeads).map((d) => {
                                            return (
                                                <li
                                                    key={d.id}
                                                    data-field='rmHead'
                                                    data-id={d.id}
                                                    data-value={d.name}
                                                    onClick={handleChange}
                                                >
                                                    {d.name}
                                                </li>
                                            )
                                        })}
                                    </ul>
                                </details>
                            </div>
                        )}
                        <div className='row'>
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
                                    {Object.values(rmTypes)?.map((d) => {
                                        return (
                                            <li
                                                key={d.id}
                                                data-field='rmType'
                                                data-id={d.id}
                                                data-value={d.name}
                                                onClick={handleChange}
                                            >
                                                {d.name}
                                            </li>
                                        )
                                    })}
                                </ul>
                            </details>
                        </div>
                        {rmType?.allowQR == 1 && (
                            <div className='row'>
                                <label htmlFor='' className='label'>
                                    QR Link
                                </label>
                                <div className='withSubtext'>
                                    <input
                                        type='text'
                                        className='input'
                                        id='qrText'
                                        value={qrText}
                                        onChange={handleChange}
                                    />
                                    <span className='sub'>Must be a valid link</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className='right'>
                        <ImgSelector />
                    </div>
                </div>
                <div id='submitBtn'>
                    <button type='submit' className='btn btn-primary' disabled={!isChanged}>
                        Save
                    </button>
                </div>
            </form>

            <dialog id='exists' className='modal'>
                <div className='modal-box'>
                    <h3 className='font-bold text-lg'>{warn}</h3>
                    <div className='modal-action'>
                        <form method='dialog'>
                            <button className='btn'>Edit</button>
                            <button className='btn btn-error'>Go To Entry</button>
                            {softWarn && (
                                <button className='btn btn-primary' onClick={saveUser}>
                                    Continue
                                </button>
                            )}
                        </form>
                    </div>
                </div>
            </dialog>
            {!isReady && (
                <div className='loader'>
                    <span className='loading loading-spinner loading-xl'></span>
                </div>
            )}
        </main>
    )
}

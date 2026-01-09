import { useContext, useEffect, useState, useRef } from 'react'
import LabelsContext from '../context/context'
import { getSettings, saveSetting, getFile } from '../context/actions'
import Icon from '../assets/icons'

export default function Settings() {
    let { dispatch } = useContext(LabelsContext)
    let [data, setData] = useState({})

    useEffect(() => {
        dispatch({ activePage: 'settings' })
        fetchSettings()
    }, [])

    async function fetchSettings() {
        let getData = await getSettings()
        setData(getData)
    }

    async function startEdit(e) {
        e.preventDefault()
        let src = e.target.dataset.src
        let id = e.target.dataset.id
        let box = document.querySelector(`#${src}`).querySelector('.rows')
        box.querySelectorAll('.row').forEach((b) => {
            let display = b.querySelector('.view')
            let edit = b.querySelector('.editBox')
            if (b.dataset.id === id) {
                b.classList.toggle('openEdit')
                display.classList.toggle('hidden')
                edit.classList.toggle('hidden')
            } else {
                b.classList.remove('openEdit')
                display.classList.remove('hidden')
                edit.classList.add('hidden')
            }
        })
    }

    async function saveEdit(e) {
        e.preventDefault()
        let values = e.target.dataset
        let table = values.table
        let row = e.target.parentNode.parentNode
        // let loc = e.target.parentNode.querySelector('input').value
        // await saveSetting(values.name, loc, values.id)
        // let row = e.target.parentNode.parentNode
        // row.querySelector('.editBox').classList.add('hidden')
        // row.querySelector('.view').classList.remove('hidden')
        // fetchSettings()
    }

    function delItem(e) {
        e.preventDefault()
    }

    async function getDir(e) {
        e.preventDefault()
        let dir = await window.electron.openDiagDir()
        e.target.parentNode.querySelector('input').value = dir
    }

    function makeDirRow(folder, label) {
        let boxID = `settings-${label}`
        return (
            <>
                <label className='label'>{label}</label>
                <div className='row dir' key={boxID} data-id={boxID}>
                    <div className='view'>
                        <div className='valueBox'>{folder?.loc}</div>
                        <button
                            className='btn'
                            data-src='folders'
                            data-id={boxID}
                            onClick={startEdit}
                        >
                            <Icon svg='edit' size='6' />
                        </button>
                    </div>
                    <div className='editBox hidden'>
                        <div className='choose'>
                            <input
                                className='input'
                                defaultValue={folder?.loc}
                            />
                            <button
                                className='btn btn-neutral'
                                onClick={getDir}
                            >
                                <Icon svg='folder' size='6' />
                            </button>
                        </div>
                        <button
                            className='btn btn-primary'
                            data-table='settings'
                            data-name={label}
                            data-id={folder?.id}
                            onClick={saveEdit}
                        >
                            <Icon svg='save' size='6' />
                        </button>
                        <button
                            className='btn'
                            data-src='folders'
                            data-id={boxID}
                            onClick={startEdit}
                        >
                            <Icon svg='cancel' size='6' />
                        </button>
                    </div>
                </div>
            </>
        )
    }

    function showImg(path, key) {
        return (
            <div className='imgWrap' key={key}>
                <img src={path} />
                <div className='bigImg'>
                    <img src={path} />
                </div>
            </div>
        )
    }

    function makeTableRow(fields, table) {
        let boxID = `${table}-${fields.id}`
        let imgSplit = fields.img.includes('\\')
            ? fields.img.split('/')
            : fields.img.split('/')
        let imgPath = imgSplit[imgSplit.length - 1]
        return (
            <div className='row' key={boxID} data-id={fields.id}>
                <div className='view'>
                    {table === 'templates' && (
                        <>
                            <div className='valueBox dept'>
                                {fields.dept.abbr} - {fields.labelType}{' '}
                            </div>
                            {showImg(fields.img, boxID)}
                        </>
                    )}
                    <div className='grow'></div>
                    <button
                        className='btn'
                        data-src={table}
                        data-id={fields.id}
                        onClick={startEdit}
                    >
                        <Icon svg='edit' size='6' />
                    </button>
                </div>
                <div className='editBox hidden'>
                    {table === 'templates' && (
                        <>
                            <details className='dropdown' id='dept'>
                                <summary className='input' id='deptChoice'>
                                    <span className='deptChoice choice'>
                                        {fields.dept.abbr}
                                    </span>
                                    <Icon svg='chevDown' />
                                </summary>
                                <ul className='menu dropdown-content'>
                                    {data?.dept?.map((d) => {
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
                            <details className='dropdown' id='dept'>
                                <summary className='input' id='rmChoice'>
                                    <span className='choice'>
                                        {fields.labelType}
                                    </span>
                                    <Icon svg='chevDown' />
                                </summary>
                                <ul className='menu dropdown-content'>
                                    <li
                                        key='rm'
                                        data-field='labelType'
                                        data-value='Person'
                                        onClick={handleChange}
                                    >
                                        Person
                                    </li>
                                </ul>
                            </details>
                            <div className='choose'>
                                <input
                                    className='input'
                                    defaultValue={fields.img}
                                />
                                <button
                                    className='btn btn-neutral'
                                    onClick={getImage}
                                >
                                    <Icon svg='folder' size='6' />
                                </button>
                            </div>
                        </>
                    )}
                    <button
                        className='btn btn-primary'
                        data-table={table}
                        data-id={fields?.id}
                        onClick={saveEdit}
                    >
                        <Icon svg='save' size='6' />
                    </button>
                    <button
                        className='btn'
                        data-src={table}
                        data-id={fields.id}
                        onClick={startEdit}
                    >
                        <Icon svg='cancel' size='6' />
                    </button>
                    {/* {del && (
                            <button className='btn btn-error' onClick={delItem}>
                                <Icon svg='trash' size='6' />
                            </button>
                        )} */}
                </div>
            </div>
        )
    }

    function handleChange(e) {
        let selected = e.target.parentNode.parentNode.querySelector('.choice')
        selected.innerText = e.target.dataset.value
        selected.dataset.id = e.target.dataset.id
    }

    async function getImage(e) {
        e.preventDefault()
        let file = await getFile()
        let split = file.split('\\')
        let pathBox = e.target.parentNode.querySelector('.showFilePath')
        pathBox.innerText = split[split.length - 1]
        pathBox.dataset.path = file
    }

    return (
        <main className='pageWrap'>
            <div className='header'>
                <h1>Settings</h1>
                <button className='btn btn-primary'>AD Sync</button>
            </div>

            <div className='settingsForm'>
                <div className='left'>
                    <fieldset className='folders' id='folders'>
                        <div className='title'>Folders</div>
                        <div className='rows'>
                            {makeDirRow(data?.folders?.Home, 'Home')}
                            {makeDirRow(data?.folders?.Data, 'Data')}
                            {makeDirRow(data?.folders?.Exports, 'Exports')}
                            {makeDirRow(data?.folders?.Batch, 'Batch')}
                            {makeDirRow(data?.folders?.Templates, 'Templates')}
                        </div>
                    </fieldset>
                </div>
                <div className='right'>
                    <fieldset className='templates' id='templates'>
                        <div className='title'>Templates</div>
                        <div className='rows'>
                            {data?.templates?.map((t) => {
                                return makeTableRow(t, 'templates')
                            })}
                        </div>
                        {/* <fieldset className='add'>
                            <div className='title'>Add</div>
                            <div className='rows'>
                                <label className='label'>Department</label>{' '}
                                <details className='dropdown' id='dept'>
                                    <summary className='input' id='deptChoice'>
                                        <span className='deptChoice choice'></span>
                                        <Icon svg='chevDown' />
                                    </summary>
                                    <ul className='menu dropdown-content'>
                                        {data?.dept?.map((d) => {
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
                                <label className='label'>Type</label>
                                <details className='dropdown' id='dept'>
                                    <summary className='input' id='rmChoice'>
                                        <span className='choice'></span>
                                        <Icon svg='chevDown' />
                                    </summary>
                                    <ul className='menu dropdown-content'>
                                        <li
                                            key='rm'
                                            data-field='labelType'
                                            data-value='Person'
                                            onClick={handleChange}
                                        >
                                            Person
                                        </li>
                                    </ul>
                                </details>
                                <label className='label'>Image</label>
                                <div className='filePath'>
                                    <div className='showFilePath'></div>
                                    <button className='btn' onClick={getImage}>
                                        Select
                                    </button>
                                </div>
                            </div>
                        </fieldset> */}
                    </fieldset>
                </div>
                {/* <fieldset>
                    <div className='title'>Departments</div>
                    <div className='rows'>
                        {makeRow('MainDB', 'manDB', data?.folders?.manDB)}
                        {data?.dept?.map((d) => {
                            return <>{d.name}</>
                        })}
                    </div>
                </fieldset>
                <fieldset>
                    <div className='title'>Room Types</div>
                    <div className='rows'>data here</div>
                    <fieldset>
                        <div className='rows'>
                            <div className='title'>Add</div>
                            <label className='label'>Name</label>{' '}
                            <input className='input' />
                            <label className='label'>Extra values</label>{' '}
                            <input className='input' />
                            <label className='label'>Prepend</label>{' '}
                            <input className='input' />
                        </div>
                    </fieldset>
                </fieldset> */}
            </div>
        </main>
    )
}

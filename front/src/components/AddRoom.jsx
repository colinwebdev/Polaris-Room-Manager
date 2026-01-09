import { useContext, useEffect, useState } from 'react'
import LabelsContext from '../context/context'
import { saveRoom, getRoom, updateRoom, delRoom } from '../context/actions'
import Icon from '../assets/icons'

export default function AddRoom() {
    let initBorders = ['t', 'r', 'l', 'b']
    let { dispatch, tempRoom, editRoom, editSub, floor } =
        useContext(LabelsContext)
    let [borders, setBorders] = useState(initBorders)
    let [isSub, setIsSub] = useState(false)
    let [maxCol, setMaxCol] = useState(100)
    let [maxRow, setMaxRow] = useState(75)
    let [editState, setEditState] = useState(null)
    let [borderBox, setBorderBox] = useState(<></>)

    let initialState = {
        num: '',
        colStart: '',
        colEnd: '',
        rowStart: '',
        rowEnd: '',
        id: '',
        sub: false,
        par: '',
    }

    let [formData, setFormData] = useState(initialState)
    let { num, colStart, colEnd, rowStart, rowEnd, id, sub, par } = formData

    useEffect(() => {
        if (!editRoom || (editRoom && editSub)) return
        setEdit()
    }, [editRoom])

    useEffect(() => {
        if (!editSub) return
        setEditSub()
    }, [editSub])

    useEffect(() => {
        dispatch({
            tempRoom: {
                ...tempRoom,
                col: colStart ? `${colStart}/${colEnd}` : null,
                row: rowStart ? `${rowStart}/${rowEnd}` : null,
                num: num,
                borders: borders,
                sub: sub,
                parent: par,
                isSub: isSub,
            },
        })
        makeBorderBox()
    }, [formData, borders])

    async function setEdit() {
        let room = await getRoom(editRoom)
        dispatch({ editSub: null })
        setIsSub(false)
        setBorders(room.borders.split(','))
        setMaxCol(100)
        setMaxRow(75)
        setEditState('editRoom')
        setFormData((prev) => ({
            ...prev,
            ...room,
            par: room.parent,
            sub: room.sub === 1,
        }))
    }

    function startAdd(e) {
        e.preventDefault()
        setIsSub(false)
        dispatch({ editRoom: null })
        setFormData(() => ({ ...initialState }))
        setBorders(initBorders)
        setMaxCol(100)
        setMaxRow(75)
        setEditState('addRoom')
    }

    async function setEditSub() {
        let room = await getRoom(editSub)
        let pRoom = await getRoom(room.parent)
        setMaxCol(pRoom.colEnd - pRoom.colStart + 1)
        setMaxRow(pRoom.rowEnd - pRoom.rowStart + 1)
        setFormData((prev) => ({
            ...prev,
            ...room,
            par: room.parent,
            sub: false,
        }))
        setIsSub(true)
        setBorders(room.borders.split(','))
        setEditState('editSub')
    }

    function startSub(e) {
        e.preventDefault()
        setMaxCol(colEnd - colStart + 1)
        setMaxRow(rowEnd - rowStart + 1)
        setIsSub(true)
        setBorders(initBorders)
        setFormData((prev) => ({
            ...prev,
            colStart: 1,
            colEnd: 2,
            rowStart: 1,
            rowEnd: 2,
            sub: false,
            par: id,
        }))

        setEditState('addSub')
    }

    async function saveData(e) {
        e.preventDefault()
        let btn = document.querySelector('.saveBtn')
        btn.classList.remove('btn-warning')
        btn.classList.add('btn-primary')
        let isValid = true
        if (colStart === '' || colEnd === '') {
            isValid = false
            document.querySelector('#colStart').classList.add('border-warning')
            document.querySelector('#colEnd').classList.add('border-warning')
        }

        if (rowStart === '' || rowEnd === '') {
            isValid = false
            document.querySelector('#rowStart').classList.add('border-warning')
            document.querySelector('#rowEnd').classList.add('border-warning')
        }

        if (!isValid) {
            btn.classList.remove('.btn-primary')
            btn.classList.add('btn-warning')
        } else {
            let saved
            if (editState === 'editRoom' || editState === 'editSub') {
                saved = await updateRoom(
                    id,
                    colStart,
                    colEnd,
                    rowStart,
                    rowEnd,
                    num,
                    floor,
                    borders,
                    sub ? 1 : 0,
                    par
                )
            } else {
                saved = await saveRoom(
                    colStart,
                    colEnd,
                    rowStart,
                    rowEnd,
                    num,
                    floor,
                    borders,
                    sub ? 1 : 0,
                    par
                )
            }
            if (saved) {
                if (['editSub', 'addSub'].includes(editState)) {
                    dispatch({ editSub: null })
                    setEdit()
                } else {
                    setFormData(() => ({ ...initialState }))
                    setBorders(initBorders)
                    setEditState(null)
                    dispatch({ tempRoom: null, editRoom: null })
                }
            }
        }
    }

    function handleChange(e) {
        e.target.classList.remove('border-warning')
        let val = e.target.value
        let field = e.target.id || e.target.dataset.field
        if (field === 'sub') {
            val = !sub
            if (val) setBorders([])
            else setBorders(initBorders)
        }
        setFormData((prev) => ({
            ...prev,
            [field]: val,
        }))
    }

    function handleNum(e) {
        e.target.classList.remove('border-warning')
        let val = e.target.value
        let field = e.target.id
        if (field === 'colStart' || field === 'colEnd') {
            if (val > maxCol) val = maxCol
        } else if (field === 'rowStart' || field === 'rowEnd') {
            if (val > maxRow) val = maxRow
        }
        setFormData((prev) => ({
            ...prev,
            [field]: parseInt(val),
        }))
    }

    function changeBorders(e) {
        e.preventDefault()
        let side = e.target.id
        if (side === 'lb' || side === 'tr') {
            setBorders([side])
        } else if (side === 'noD') {
            setBorders(initBorders)
        } else if (borders.includes(side)) {
            let newBorders = borders.filter((b) => b !== side)
            setBorders(newBorders)
        } else {
            setBorders((prev) => [...prev, side])
        }
    }

    function deleteRoom(e) {
        e.preventDefault()
        delRoom(id)
        setFormData(() => ({ ...initialState }))
        setBorders(initBorders)
        setEditState(null)
        dispatch({ tempRoom: null, editRoom: null, editSub: null })
    }

    function cancelEdit(e) {
        e.preventDefault()
        if (isSub) {
            setEdit()
        } else {
            dispatch({ tempRoom: null, editRoom: null })
            setEditState(null)
            setFormData(initialState)
            setBorders(initBorders)
        }

        setIsSub(false)
    }

    function handleGridBtn(e) {
        e.preventDefault()
        let side = e.target.id
        let func = e.target.dataset.func
        let grid = {
            colStart: colStart,
            colEnd: colEnd,
            rowStart: rowStart,
            rowEnd: rowEnd,
        }
        if (side === 'colStart') {
            let cs = func === 'add' ? grid.colStart + 1 : grid.colStart - 1
            if (cs < 1) cs = 1
            else if (cs >= colEnd) cs = colEnd - 1
            else if (cs >= maxCol) cs = maxCol - 1
            grid.colStart = cs
        } else if (side === 'colEnd') {
            let ce = func === 'add' ? grid.colEnd + 1 : grid.colEnd - 1
            if (ce > maxCol) ce = maxCol
            else if (ce <= colStart) ce = colStart + 1
            else if (ce <= 1) ce = 2
            grid.colEnd = ce
        } else if (side === 'rowStart') {
            let rs = func === 'add' ? grid.rowStart + 1 : grid.rowStart - 1
            if (rs < 1) rs = 1
            else if (rs >= rowEnd) rs = rowEnd - 1
            else if (rs >= maxRow) rs = maxRow - 1
            grid.rowStart = rs
        } else if (side === 'rowEnd') {
            let re = func === 'add' ? grid.rowEnd + 1 : grid.rowEnd - 1
            if (re > maxRow) re = maxRow
            else if (re <= rowStart) re = rowStart + 1
            else if (re <= 1) re = 2
            grid.rowEnd = re
        }
        setFormData((prev) => ({ ...prev, ...grid }))
    }

    function makeBorderBox() {
        let isDiag = borders.includes('lb') || borders.includes('tr')
        let rStyle = {
            paddingTop: borders.includes('t') ? '4px' : 0,
            paddingRight: borders.includes('r') ? '4px' : 0,
            paddingBottom: borders.includes('b') ? '4px' : 0,
            paddingLeft: borders.includes('l') ? '4px' : 0,
        }

        let dir = borders.includes('lb') ? '45deg' : '-45deg'

        let bg = {
            backgroundImage: `linear-gradient(${dir}, var(--color-base-50) calc(50% - 4px), transparent calc(50% - 4px)`,
        }

        let RoomSideControl = ({ side, sideClass, diag }) => {
            let borderIcon = 'plus'
            let borderID = side
            if (diag) {
                borderIcon = borders.includes('lb') ? 'rotateCW' : 'rotateCCW'
                borderID = borders.includes('lb') ? 'tr' : 'lb'
            } else if (borders.includes(side)) {
                borderIcon = 'ban'
            }
            return (
                <div className={`control ${sideClass}`}>
                    {!sub && (
                        <div
                            className='btn borderBtn'
                            onClick={changeBorders}
                            id={borderID}
                        >
                            <Icon svg={borderIcon} />
                        </div>
                    )}
                </div>
            )
        }

        let DiagBtn = () => {
            return isSub ? (
                <div
                    className='btn'
                    onClick={changeBorders}
                    id={isDiag ? 'noD' : 'lb'}
                >
                    {isDiag ? <Icon svg='ban' /> : '/'}
                </div>
            ) : (
                <></>
            )
        }
        let boxClass = ['room']
        if (isDiag) boxClass.push(borders.includes('lb') ? 'diagLB' : 'diagTR')

        setBorderBox(
            <div className='borders'>
                {isDiag ? (
                    <RoomSideControl side='t' sideClass='top' diag='d' />
                ) : (
                    <>
                        <RoomSideControl side='t' sideClass='top' />
                        <RoomSideControl side='r' sideClass='right' />
                        <RoomSideControl side='l' sideClass='left' />
                        <RoomSideControl side='b' sideClass='bottom' />
                    </>
                )}
                <div className={boxClass.join(' ')} style={rStyle}>
                    <div className='roomInner' style={isDiag ? bg : {}}>
                        <DiagBtn />
                    </div>
                </div>
            </div>
        )
    }

    function RoomControl() {
        return (
            <>
                <div className='roomBoxWrap col-span-2 w-full -mt-10 flex flex-col items-center'>
                    <div className='roomBox grid'>
                        <div className='roomFrame border-2 border-base-300'>
                            <div className='overlap up'></div>
                            <div className='overlap dn'></div>
                            <div className='overlap lt'></div>
                            <div className='overlap rt'></div>
                        </div>
                        <div className='up btnWrap'>
                            <button
                                className='btn'
                                id='rowStart'
                                onClick={handleGridBtn}
                                data-func='min'
                            >
                                <Icon svg='carUp' size='4' />
                            </button>
                            <button
                                className='btn'
                                id='rowStart'
                                onClick={handleGridBtn}
                                data-func='add'
                            >
                                <Icon svg='carDown' size='4' />
                            </button>
                        </div>
                        <div className='dn btnWrap'>
                            <button
                                className='btn'
                                id='rowEnd'
                                onClick={handleGridBtn}
                                data-func='add'
                            >
                                <Icon svg='carDown' size='4' />
                            </button>
                            <button
                                className='btn'
                                id='rowEnd'
                                onClick={handleGridBtn}
                                data-func='min'
                            >
                                <Icon svg='carUp' size='4' />
                            </button>
                        </div>
                        <div className='lt btnWrap'>
                            <button
                                className='btn'
                                id='colStart'
                                onClick={handleGridBtn}
                                data-func='min'
                            >
                                <Icon svg='carLeft' size='4' />
                            </button>
                            <button
                                className='btn'
                                id='colStart'
                                onClick={handleGridBtn}
                                data-func='add'
                            >
                                <Icon svg='carRight' size='4' />
                            </button>
                        </div>
                        <div className='rt btnWrap'>
                            <button
                                className='btn'
                                id='colEnd'
                                onClick={handleGridBtn}
                                data-func='add'
                            >
                                <Icon svg='carRight' size='4' />
                            </button>
                            <button
                                className='btn'
                                id='colEnd'
                                onClick={handleGridBtn}
                                data-func='min'
                            >
                                <Icon svg='carLeft' size='4' />
                            </button>
                        </div>
                    </div>
                </div>
            </>
        )
    }

    return (
        <>
            <div className='addBox'>
                <button
                    className={`btn ${id && sub ? '' : 'btn-primary'}`}
                    onClick={startAdd}
                >
                    New Room
                </button>
                {id && sub && (
                    <button className='btn btn-primary' onClick={startSub}>
                        Subdivide
                    </button>
                )}
            </div>
            {editState && (
                <div className='addForm'>
                    <form className='addRoom'>
                        <label htmlFor='' className='label'>
                            Num
                        </label>
                        <input
                            type='text'
                            className='input'
                            id='num'
                            onChange={handleChange}
                            value={num}
                            disabled={isSub}
                        />
                        <label htmlFor='' className='label'>
                            Column
                        </label>
                        <div>
                            <input
                                type='number'
                                className='input'
                                id='colStart'
                                min='1'
                                max={maxCol}
                                step='1'
                                onChange={handleNum}
                                value={colStart}
                            />
                            <input
                                type='number'
                                className='input'
                                id='colEnd'
                                min='1'
                                max={maxCol}
                                onChange={handleNum}
                                value={colEnd}
                            />
                        </div>
                        <label htmlFor='' className='label'>
                            Row
                        </label>
                        <div>
                            <input
                                type='number'
                                className='input'
                                id='rowStart'
                                min='1'
                                max={maxRow}
                                onChange={handleNum}
                                value={rowStart}
                            />
                            <input
                                type='number'
                                className='input'
                                id='rowEnd'
                                min='2'
                                max={maxRow}
                                onChange={handleNum}
                                value={rowEnd}
                            />
                        </div>
                        {!isSub ? (
                            <>
                                <label htmlFor='' className='label'>
                                    Custom
                                </label>
                                <label className='checkWrap'>
                                    <input
                                        type='checkbox'
                                        onChange={handleChange}
                                        checked={sub}
                                        id='sub'
                                    />
                                    <span className='check'></span>
                                </label>
                            </>
                        ) : (
                            <div className='spacer col-span-2'></div>
                        )}

                        <div className='advanced col-span-2'>{borderBox}</div>
                        <div className='row justify-between mt-4 col-span-2'>
                            <button className='btn' onClick={cancelEdit}>
                                <Icon svg='cancel' size='5' />
                            </button>
                            {id !== '' && (
                                <button
                                    className='btn btn-error'
                                    onClick={deleteRoom}
                                >
                                    <Icon svg='trash' size='5' />
                                </button>
                            )}
                            <div className='space'></div>
                            <button
                                className='btn btn-primary saveBtn'
                                onClick={saveData}
                            >
                                <Icon svg='save' size='5' />
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </>
    )
}

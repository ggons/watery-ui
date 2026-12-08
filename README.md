# Watery-UI

Promise-based modals for React. Call `openModal()`, `await` it, and get back `{ isConfirm, data }`. No CSS framework needed and no dependencies besides React.

```jsx
const { isConfirm } = await openModal({ header: 'Delete?', body: 'This cannot be undone.', onCancel() {} });
if (isConfirm) remove();
```

## Table of contents

- <a href="#Installation">Installation</a>
- <a href="#Modal">Modal</a>
- <a href="#Changelog">Changelog</a>

## Installation

To install, you can use npm or yarn:

```
$ npm install watery-ui
$ yarn add watery-ui
```

Requires React 17 or newer. TypeScript types are included, and both ESM and CommonJS builds are shipped.

## Modal

You can make modals and use them in the style you want.

Modals can operate synchronously/asynchronously,

You can also pass the value to the place called within the modal.

1. First, add a provider.

```
import { ModalProvider } from 'watery-ui';

<ModalProvider>
  <App />
</ModalProvider>
```

2. Get openModal from useModal. And use openModal.

```
import { useModal } from 'watery-ui';

function ModalSample() {
  const { openModal } = useModal();

  const handleOpenModalBtnClick = () => {
    openModal({
      Modal: ({ onConfirm, onClose }) => {
        return (
          <div>
            <h2>MODAL</h2>
            <button onClick={() => onConfirm()}>CONFIRM</button>
            <button onClick={() => onClose()}>CLOSE</button>
          </div>
        )
      }
    })
  }

  return (
    <button onClick={handleOpenModalBtnClick}>OPEN MODAL</button>
  )
}
```

### openModal(params)

The return value of openModal is in the form of Promise.

The return value is { isConfirm, data }.

- isConfirm: If onConfirm is operated, it has a true value, and if it is onClose, it has a false value.
- data: If a value is sent to the first factor of onConfirm or onClose, the value is returned by putting it in the data.

<table style="margin: 10px 0;">
  <tr>
    <th>Name</th>
    <th>Description</th>
    <th>Default</th>
  </tr>
  <tr>
    <td>Modal</td>
    <td>
      (component) Your own modal. It receives <code>onConfirm</code> and <code>onClose</code> as props. You can build it with <code>Modal</code>, <code>ModalHeader</code>, <code>ModalBody</code> and <code>ModalFooter</code>.
    </td>
    <td></td>
  </tr>
  <tr>
    <td>overlayClose</td>
    <td>
      (boolean) Whether to close when you click Overlay
    </td>
    <td>false</td>
  </tr>
  <tr>
    <td>onOk</td>
    <td>
      (function) It is a function that runs within onConfirm.
    </td>
    <td></td>
  </tr>
  <tr>
    <td>onCancel</td>
    <td>
      (function) It is a function that runs within onClose. In the built-in modal it also shows the cancel button.
    </td>
    <td></td>
  </tr>
  <tr>
    <td>overlayStyle</td>
    <td>
      (object) Create a style to apply to Overlay.
    </td>
    <td></td>
  </tr>
  <tr>
    <td>header</td>
    <td>(ReactNode) Title of the built-in modal. Used when <code>Modal</code> is not given.</td>
    <td></td>
  </tr>
  <tr>
    <td>body</td>
    <td>(ReactNode) Content of the built-in modal. A React element receives <code>onConfirm</code> and <code>onClose</code> as props.</td>
    <td></td>
  </tr>
  <tr>
    <td>closeButton</td>
    <td>(boolean) Show an X button and a cancel button in the built-in modal</td>
    <td>false</td>
  </tr>
  <tr>
    <td>confirmText / cancelText</td>
    <td>(ReactNode) Button labels of the built-in modal</td>
    <td>확인 / 취소</td>
  </tr>
  <tr>
    <td>escClose</td>
    <td>(boolean) Close the top-most modal when Escape is pressed</td>
    <td>false</td>
  </tr>
</table>

#### Examples

```
  const handleModalOpenBtnClick = async () => {
    const result = await openModal({
      Modal: ({ onConfirm, onClose }) => (
        <div>
          <h2>MODAL</h2>
          <button onClick={() => onConfirm('Confirm')}>CONFIRM MODAL</button>
          <button onClick={() => onClose('Close')}>CLOSE MODAL</button>
        </div>
      ),
      onOk: () => {
        console.log('onOk');
      },
      onCancel: () => {
        console.log('onCancel');
      },
      overlayClose: true,
    });

    console.log(result);

    // When you click CONFIRM MODAL
    // output: onOk
    // output: { isConfirm: true, data: 'Confirm' }

    // When you click CLOSE MODAL
    // output: onCancel
    // output: { isConfirm: false, data: 'Close' }
  };
```

#### Built-in modal

```jsx
const result = await openModal({
  header: 'Notice',
  body: 'Saved successfully.',
  closeButton: true,
  escClose: true,
});
```

#### Building blocks

```jsx
import { Modal, ModalHeader, ModalBody, ModalFooter } from 'watery-ui';

openModal({
  Modal: ({ onConfirm, onClose }) => (
    <Modal>
      <ModalHeader>Title</ModalHeader>
      <ModalBody>Body</ModalBody>
      <ModalFooter>
        <button onClick={() => onClose()}>Cancel</button>
        <button onClick={() => onConfirm('ok')}>OK</button>
      </ModalFooter>
    </Modal>
  ),
});
```

## Changelog

### 0.1.0

- Fixed: installing the package also installed `react-scripts`, testing libraries and a pinned React 18 (about 1,500 packages, 320 MB). React and React DOM are now peer dependencies, and the package has no other dependencies. This also stops the "Invalid hook call" error caused by a second copy of React.
- Fixed: the published files were ES modules under `main`, so `require('watery-ui')` failed in Jest and Node. ESM (`dist/index.mjs`) and CommonJS (`dist/index.cjs`) builds are both shipped now.
- Fixed: the built-in modal used Tailwind CSS classes, so it showed up unstyled in apps without Tailwind. It now uses inline styles.
- Fixed: two modals opened in the same millisecond got the same id, so closing one closed both.
- Fixed: TypeScript errors for the documented usage. `Modal` now accepts a component that takes `onConfirm`/`onClose`, `openModal` returns `Promise<{ isConfirm, data }>`, and `<Modal>` no longer requires unused props.
- Fixed: a non-element `body`, such as a number, crashed the built-in modal.
- Fixed: double-clicking confirm ran `onOk` twice.
- Added: `escClose`, `confirmText`, `cancelText`, a `ModalFooter` component, `role="dialog"` and `aria-modal` on the built-in modal, and tests.
- The modal root is created after mount, so `ModalProvider` can be rendered on the server.

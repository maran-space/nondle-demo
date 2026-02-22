import { IconEdit, IconFileText, IconHistory, IconPackageImport, IconPackageOff, IconPlus, IconReport, IconRestore, IconSettings, IconShoppingCartPlus, IconTrash, IconUsers } from "@tabler/icons-react";

export const guides = [
    {
        id: 1,
        title: "Configura tu negocio",
        description: "Agrega un RUC, dirección, web y descripción a tu negocio.",
        body: [
            "Ingresa a la sección de configuración de tu negocio en el menu lateral.",
            "Completa los campos requeridos como RUC, dirección, sitio web y una breve descripción de tu negocio.",
            "Guarda los cambios para actualizar la información de tu negocio.",
            "Estos cambios se reflejarán en la boleta de venta."
        ],
        icon: IconSettings
    },
    {
        id: 2,
        title: "Crea tu primer producto",
        body: [
            "Ingresa a la sección de productos en el menú lateral.",
            "Haz clic en el botón 'Crear producto'.",
            "Completa los campos requeridos como nombre, precio, stock y descripción.",
            "Guarda los cambios para agregar el producto a tu catálogo."
        ],
        icon: IconPackageImport,
        description: "Agrega un nombre, precio, stock y descripción a tu producto."
    },
    {
        id: 3,
        title: "Editar un producto",
        body: [
            "Ingresa a la sección de productos en el menú lateral.",
            "Haz clic en el botón 'Editar' en el menu del producto especifico.",
            "Completa los campos requeridos como nombre, precio, stock y descripción.",
            "Guarda los cambios para actualizar el producto."
        ],
        icon: IconEdit,
        description: "Actualiza el nombre, precio, stock o descripción de tu producto."
    },
    {
        id: 4,
        title: "Eliminar un producto",
        body: [
            "Ingresa a la sección de productos en el menú lateral.",
            "Haz clic en el botón 'Eliminar' en el menu del producto especifico.",
            "Confirma la eliminación del producto."
        ],
        icon: IconTrash,
        description: "Elimina un producto de tu catálogo."
    },
    {
        id: 5,
        title: "Desactivar un producto",
        body: [
            "Ingresa a la sección de productos en el menú lateral.",
            "Haz clic en el botón 'Desactivar' en el menu del producto especifico.",
            "Confirma la desactivación del producto."
        ],
        icon: IconPackageOff,
        description: "Desactiva un producto para que no esté disponible en tu catálogo."
    },
    {
        id: 6,
        title: "Ingresar stock a un producto",
        body: [
            "Ingresa a la sección de productos en el menú lateral.",
            "Haz clic en el botón 'Ingresar' en el menu del producto especifico.",
            "Completa los campos requeridos como cantidad y descripción.",
            "Guarda los cambios para actualizar el stock del producto."
        ],
        icon: IconPackageImport,
        description: "Agrega stock a un producto existente."
    },
    {
        id: 7,
        title: "Crear un proveedor",
        body: [
            "Ingresa a la sección de proveedores en el menú lateral.",
            "Haz clic en el botón 'Crear proveedor'.",
            "Completa los campos requeridos como nombre, teléfono y correo electrónico.",
            "Guarda los cambios para agregar el proveedor."
        ],
        icon: IconPlus,
        description: "Crea un nuevo proveedor en el sistema."
    },
    {
        id: 8,
        title: "Editar un proveedor",
        body: [
            "Ingresa a la sección de proveedores en el menú lateral.",
            "Haz clic en el botón 'Editar' en el menu del proveedor especifico.",
            "Completa los campos requeridos como nombre, teléfono y correo electrónico.",
            "Guarda los cambios para actualizar el proveedor."
        ],
        icon: IconEdit,
        description: "Edita los datos de un proveedor existente."
    },
    {
        id: 9,
        title: "Eliminar un proveedor",
        body: [
            "Ingresa a la sección de proveedores en el menú lateral.",
            "Haz clic en el botón 'Eliminar' en el menu del proveedor especifico.",
            "Confirma la eliminación del proveedor."
        ],
        icon: IconTrash,
        description: "Elimina un proveedor de tu lista."
    },
    {
        id: 10,
        title: "Crea un nuevo usuario",
        body: [
            "Ingresa a la sección de usuarios en el menú lateral.",
            "Haz clic en el botón 'Crear usuario'.",
            "Completa los campos requeridos como nombre, correo electrónico y contraseña.",
            "Guarda los cambios para agregar el usuario."
        ],
        icon: IconPlus,
        description: "Crea un nuevo usuario en el sistema."
    },
    {
        id: 11,
        title: "Editar un usuario",
        body: [
            "Ingresa a la sección de usuarios en el menú lateral.",
            "Haz clic en el botón 'Editar' en el menu del usuario especifico.",
            "Completa los campos requeridos como nombre, correo electrónico y contraseña.",
            "Guarda los cambios para actualizar el usuario."
        ],
        icon: IconEdit,
        description: "Edita los datos de un usuario existente."
    },
    {
        id: 12,
        title: "Eliminar un usuario",
        body: [
            "Ingresa a la sección de usuarios en el menú lateral.",
            "Haz clic en el botón 'Eliminar' en el menu del usuario especifico.",
            "Confirma la eliminación del usuario."
        ],
        icon: IconTrash,
        description: "Elimina un usuario del sistema."
    },
    {
        id: 13,
        title: "Restablecer bonus de un usuario",
        body: [
            "Ingresa a la sección de usuarios en el menú lateral.",
            "Haz clic en el botón 'Restablecer' en el menu del usuario especifico.",
            "Confirma la restablecimiento del bonus del usuario."
        ],
        icon: IconRestore,
        description: "Restablece el bonus de un usuario a su valor inicial."
    },
    {
        id: 14,
        title: "Crear un nuevo pedido",
        body: [
            "Ingresa a la sección de pedidos en el menú lateral.",
            "Haz clic en el botón 'Crear pedido'.",
            "Completa los campos requeridos como proovedor, productos y cantidad.",
            "Guarda los cambios para crear el pedido."
        ],
        icon: IconShoppingCartPlus,
        description: "Crea un nuevo pedido en el sistema."
    },
    {
        id: 15,
        title: "Verificar las sesiones",
        body: [
            "Ingresa a la sección de sesiones en el menú lateral.",
            "Verifica que las sesiones estén activas y funcionando correctamente."
        ],
        icon: IconHistory,
        description: "Verifica que las sesiones estén activas y funcionando correctamente."
    },
    {
        id: 16,
        title: "Verificar los pedidos",
        body: [
            "Ingresa a la sección de pedidos en el menú lateral.",
            "Verifica que los pedidos estén registrados correctamente."
        ],
        icon: IconFileText,
        description: "Verifica que los pedidos, su estado y más información."
    },
    {
        id: 17,
        title: "Verificar los usuarios",
        body: [
            "Ingresa a la sección de usuarios en el menú lateral.",
            "Verifica que los usuarios estén registrados correctamente."
        ],
        icon: IconUsers,
        description: "Verifica que los usuarios estén registrados correctamente."
    },
    {
        id: 18,
        title: "Generar reporte de inventario",
        body: [
            "Ingresa a la sección de reportes en el menú lateral.",
            "Selecciona la opción de 'Reporte de inventario'.",
            "Genera el reporte para obtener un resumen del inventario actual."
        ],
        icon: IconReport,
        description: "Genera un reporte de inventario para obtener un resumen del inventario actual."
    },
]
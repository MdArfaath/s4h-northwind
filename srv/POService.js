const cds = require("@sap/cds");
const axios = require("axios");
const { executeHttpRequest } = require("@sap-cloud-sdk/http-client");

module.exports = cds.service.impl(async function () {

    const { NWProducts, ExternalS4 } = this.entities;

    // ----------------------------------------------------------
    // NORTHWIND (PUBLIC ODATA)
    // ----------------------------------------------------------
    this.on("READ", NWProducts, async () => {
        const url =
            "https://services.odata.org/V4/Northwind/Northwind.svc/Products?$format=json";

        const response = await axios.get(url);

        return response.data.value.map(p => ({
            ProductID: p.ProductID,
            ProductName: p.ProductName,
            UnitPrice: p.UnitPrice,
            QuantityPerUnit: p.QuantityPerUnit
        }));
    });

    // ----------------------------------------------------------
    // S/4 VIA DESTINATION (LOCAL BAS using default-env.json)
    // ----------------------------------------------------------
    this.on("READ", ExternalS4, async () => {
    const response = await executeHttpRequest(
        { destinationName: "s4" },
        {
            method: "GET",
            url: "/sap/opu/odata/sap/Z301668_KNA1_SRV/Z301668ODATASet",
            params: {
                "sap-client": "100",
                "$format": "json"
            }
        }
    );

    // Classic ABAP OData response
    const results = response.data.d.results;

    return results.map(r => ({
        id: r.Kunnr,      // adjust if field name differs
        data: r.Name1    // adjust if field name differs
    }));
});


});
